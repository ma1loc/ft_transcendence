using System.Data;
using Core.Entities;
using Core.Enums;
using Core.Interfaces;
using Infrastructure.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Services;

// No payment state is changed by browser redirects. Stripe events and reconciliation
// are the source of truth, and transitions never downgrade a paid/refunded order.
public sealed class OrderPaymentService(
    StoreContext context,
    IStripePaymentGateway stripe,
    ILogger<OrderPaymentService> logger) : IOrderPaymentService
{
    public async Task<PaymentStartResult?> StartAsync(
        string buyerId, int orderId, CancellationToken cancellationToken = default)
    {
        var order = await context.Orders
            .Include(o => o.SellerOrders)
            .SingleOrDefaultAsync(o => o.Id == orderId && o.BuyerId == buyerId,
                cancellationToken);
        if (order is null) return null;
        if (order.Status is OrderStatus.Cancelled or OrderStatus.Refunded)
            throw new InvalidOperationException("This order cannot be paid.");

        var amountMinor = ValidateAmount(order);

        var intent = string.IsNullOrWhiteSpace(order.PaymentIntentId)
            ? await stripe.CreateForOrderAsync(
                order.Id, buyerId, amountMinor, order.Currency, cancellationToken)
            : await stripe.RetrieveAsync(order.PaymentIntentId, cancellationToken);

        VerifyOwnershipAndAmount(order, intent);

        // The webhook may arrive before this write. It can attach using the Stripe
        // metadata order_id; both paths converge on the same PaymentIntentId.
        if (order.PaymentIntentId is not null &&
            !string.Equals(order.PaymentIntentId, intent.Id, StringComparison.Ordinal))
            throw new InvalidOperationException("An order cannot have two PaymentIntents.");

        order.PaymentIntentId = intent.Id;
        ApplyState(order, intent, eventType: null);
        await context.SaveChangesAsync(cancellationToken);

        if (string.IsNullOrWhiteSpace(intent.ClientSecret))
            throw new InvalidOperationException("Stripe did not return a client secret.");

        return new PaymentStartResult(intent.Id, intent.ClientSecret);
    }

    private static long ValidateAmount(Order order)
    {
        if (!string.Equals(order.Currency, "MAD", StringComparison.OrdinalIgnoreCase) ||
            order.Total <= 0m || order.Total > 99999999m ||
            order.DeliveryFee < 0m ||
            order.Total != order.Subtotal + order.DeliveryFee ||
            order.SellerOrders.Count == 0 ||
            order.SellerOrders.Any(so => string.IsNullOrWhiteSpace(so.SellerId) ||
                                         so.Subtotal < 0m) ||
            order.SellerOrders.Sum(so => so.Subtotal) != order.Subtotal)
            throw new InvalidOperationException("Order totals or seller split are invalid.");

        var minor = order.Total * 100m;
        if (minor != decimal.Truncate(minor))
            throw new InvalidOperationException("Order total has too many decimals.");
        return checked((long)minor);
    }

    private static void VerifyOwnershipAndAmount(Order order, IntentState intent)
    {
        // Every created intent has immutable order metadata and server-computed amount.
        if (intent.OrderId != order.Id ||
            intent.BuyerId != order.BuyerId ||
            !string.Equals(intent.Currency, order.Currency, StringComparison.OrdinalIgnoreCase) ||
            intent.AmountMinor != checked((long)(order.Total * 100m)))
            throw new InvalidOperationException("Stripe intent does not match this order.");
    }

    private static void ApplyState(Order order, IntentState intent, string? eventType)
    {
        // Full refund has precedence over any later/out-of-order payment event.
        if (intent.FullyRefunded && intent.Status == "succeeded")
        {
            // Even if the "succeeded" event was missed and the DB still says
            // PendingPayment, a verified full refund is the terminal state.
            order.Status = OrderStatus.Refunded;
            return;
        }

        if (order.Status == OrderStatus.Refunded)
            return;

        if (intent.Status == "succeeded")
        {
            order.Status = OrderStatus.Paid;
            return;
        }

        // Do not downgrade a paid order on a delayed failure/cancellation event.
        if (order.Status == OrderStatus.Paid)
            return;

        if (intent.Status == "canceled")
            order.Status = OrderStatus.Cancelled;
        else if (eventType == "payment_intent.payment_failed" &&
                 order.Status == OrderStatus.PendingPayment)
            order.Status = OrderStatus.PaymentFailed;
    }

}
