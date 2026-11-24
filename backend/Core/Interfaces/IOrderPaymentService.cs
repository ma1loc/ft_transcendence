namespace Core.Interfaces;

public sealed record PaymentStartResult(string PaymentIntentId, string ClientSecret);
public sealed record PaymentRefundResult(string Status);
public sealed record ReconciliationResult(int Updated, int LastOrderId);

public interface IOrderPaymentService
{
    Task<PaymentStartResult?> StartAsync(
        string buyerId, int orderId, CancellationToken cancellationToken = default);

    // The event's signature must be verified by the webhook controller first.
    Task HandleVerifiedEventAsync(
        string eventId, string eventType, string paymentIntentId,
        CancellationToken cancellationToken = default);

    Task<PaymentRefundResult?> RefundAsync(
        int orderId, CancellationToken cancellationToken = default);

    Task<int> ExpireUnpaidAsync(CancellationToken cancellationToken = default);

    Task<ReconciliationResult> ReconcileAsync(
        int afterOrderId, CancellationToken cancellationToken = default);
}
