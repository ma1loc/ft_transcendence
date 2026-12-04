using Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Stripe;

namespace Infrastructure.Services;

// Uses an explicitly scoped StripeClient instead of a process-global API key.
public sealed class StripePaymentGateway(IConfiguration configuration) : IStripePaymentGateway
{
    private StripeClient Client()
    {
        var key = configuration["Stripe:SecretKey"];
        if (string.IsNullOrWhiteSpace(key))
            throw new InvalidOperationException("Stripe:SecretKey is not configured.");
        return new StripeClient(key);
    }

    public async Task<IntentState> CreateForOrderAsync(
        int orderId, Guid checkoutId, string buyerId, long amountMinor, string currency,
        CancellationToken cancellationToken = default)
    {
        var service = new PaymentIntentService(Client());
        var intent = await service.CreateAsync(
            new PaymentIntentCreateOptions
            {
                Amount = amountMinor,
                Currency = currency.ToLowerInvariant(),
                AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions
                {
                    Enabled = true
                },
                Metadata = new Dictionary<string, string>
                {
                    ["order_id"] = orderId.ToString(System.Globalization.CultureInfo.InvariantCulture),
                    ["buyer_id"] = buyerId,
                    ["checkout_id"] = checkoutId.ToString("N")
                }
            },
            new RequestOptions
            {
                // Order numbers can repeat across databases. The checkout ID survives retries.
                IdempotencyKey = $"souqcraft:order:{orderId}:checkout:{checkoutId:N}:payment:v2"
            },
            cancellationToken);

        return await ToStateAsync(intent, cancellationToken);
    }

    public async Task<IntentState> RetrieveAsync(
        string paymentIntentId, CancellationToken cancellationToken = default)
    {
        var service = new PaymentIntentService(Client());
        var intent = await service.GetAsync(paymentIntentId, cancellationToken: cancellationToken);
        return await ToStateAsync(intent, cancellationToken);
    }

    public async Task<IntentState> CancelAsync(
        string paymentIntentId, CancellationToken cancellationToken = default)
    {
        var intent = await new PaymentIntentService(Client())
            .CancelAsync(paymentIntentId, cancellationToken: cancellationToken);
        return await ToStateAsync(intent, cancellationToken);
    }

    public async Task<RefundState> RefundSellerShareAsync(
        int orderId, int sellerOrderId, string paymentIntentId, long amountMinor,
        bool useLegacyKey, CancellationToken cancellationToken = default)
    {
        if (amountMinor <= 0)
            throw new ArgumentOutOfRangeException(nameof(amountMinor));

        var service = new RefundService(Client());
        var refund = await service.CreateAsync(
            new RefundCreateOptions
            {
                PaymentIntent = paymentIntentId,
                Amount = amountMinor,
                Reason = "requested_by_customer",
                // Do not modify the request parameters of a v1 refund retry;
                // Stripe compares the full request when reusing a key.
                Metadata = useLegacyKey ? null : new Dictionary<string, string>
                {
                    ["order_id"] = orderId.ToString(System.Globalization.CultureInfo.InvariantCulture),
                    ["seller_order_id"] = sellerOrderId.ToString(System.Globalization.CultureInfo.InvariantCulture)
                }
            },
            new RequestOptions
            {
                // A repeated HTTP request or SQL failure must not refund twice.
                IdempotencyKey = useLegacyKey
                    ? $"souqcraft:order:{orderId}:seller:{sellerOrderId}:refund:v1"
                    : $"souqcraft:refund:{paymentIntentId}:seller:{sellerOrderId}:v2"
            }, cancellationToken);

        // Stripe may replay the original 'pending' create response for this
        // idempotency key, so retrieve the current status before settling stock.
        if (refund.Status != "succeeded")
            refund = await service.GetAsync(refund.Id, cancellationToken: cancellationToken);

        if (!string.Equals(refund.PaymentIntentId, paymentIntentId, StringComparison.Ordinal) ||
            refund.Amount != amountMinor)
            throw new InvalidOperationException(
                "Stripe returned a refund for a different payment or amount; manual reconciliation required.");

        return new RefundState(refund.Id, refund.Status);
    }

    public async Task<RefundState> RefundFullAsync(
        int orderId, string paymentIntentId, bool useLegacyKey,
        CancellationToken cancellationToken = default)
    {
        var refund = await new RefundService(Client()).CreateAsync(
            new RefundCreateOptions
            {
                PaymentIntent = paymentIntentId,
                Reason = "requested_by_customer"
            },
            new RequestOptions
            {
                IdempotencyKey = useLegacyKey
                    ? $"souqcraft:order:{orderId}:full-refund:v1"
                    : $"souqcraft:refund:{paymentIntentId}:full:v2"
            }, cancellationToken);

        if (!string.Equals(refund.PaymentIntentId, paymentIntentId, StringComparison.Ordinal))
            throw new InvalidOperationException(
                "Stripe returned a full refund for another payment; manual reconciliation required.");

        return new RefundState(refund.Id, refund.Status);
    }

    private async Task<IntentState> ToStateAsync(
        PaymentIntent intent, CancellationToken cancellationToken)
    {
        int? orderId = null;
        if (intent.Metadata is not null &&
            intent.Metadata.TryGetValue("order_id", out var orderText) &&
            int.TryParse(orderText, out var parsedOrderId))
            orderId = parsedOrderId;

        var fullyRefunded = false;
        if (!string.IsNullOrWhiteSpace(intent.LatestChargeId))
        {
            var charge = await new ChargeService(Client())
                .GetAsync(intent.LatestChargeId, cancellationToken: cancellationToken);
            fullyRefunded = charge.Amount > 0 && charge.AmountRefunded >= charge.Amount;
        }

        string? buyerId = null;
        if (intent.Metadata is not null &&
            intent.Metadata.TryGetValue("buyer_id", out var parsedBuyerId))
            buyerId = parsedBuyerId;

        string? checkoutId = null;
        if (intent.Metadata is not null &&
            intent.Metadata.TryGetValue("checkout_id", out var rawCheckoutId))
            checkoutId = rawCheckoutId;

        return new IntentState(
            intent.Id, intent.Status, intent.Amount, intent.Currency,
            orderId, buyerId, fullyRefunded, intent.ClientSecret,
            intent.LastPaymentError is not null, checkoutId);
    }
}
