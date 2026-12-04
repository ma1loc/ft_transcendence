namespace Core.Interfaces;

// Stripe types never leak outside Infrastructure.
public sealed record IntentState(
    string Id,
    string Status,
    long AmountMinor,
    string Currency,
    int? OrderId,
    string? BuyerId,
    bool FullyRefunded,
    string? ClientSecret,
    bool PaymentFailed,
    string? CheckoutId = null);

public sealed record RefundState(string Id, string Status);

public interface IStripePaymentGateway
{
    Task<IntentState> CreateForOrderAsync(
        int orderId, Guid checkoutId, string buyerId, long amountMinor, string currency,
        CancellationToken cancellationToken = default);

    Task<IntentState> CancelAsync(string paymentIntentId, CancellationToken cancellationToken = default);

    Task<IntentState> RetrieveAsync(
        string paymentIntentId, CancellationToken cancellationToken = default);

    // Refund only a seller's share, using a stable idempotency key per sale.
    Task<RefundState> RefundSellerShareAsync(
        int orderId, int sellerOrderId, string paymentIntentId, long amountMinor,
        bool useLegacyKey, CancellationToken cancellationToken = default);

    Task<RefundState> RefundFullAsync(
        int orderId, string paymentIntentId, bool useLegacyKey,
        CancellationToken cancellationToken = default);
}
