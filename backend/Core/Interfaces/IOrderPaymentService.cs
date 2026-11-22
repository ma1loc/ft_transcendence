namespace Core.Interfaces;

public sealed record PaymentStartResult(string PaymentIntentId, string ClientSecret);

public interface IOrderPaymentService
{
    Task<PaymentStartResult?> StartAsync(
        string buyerId, int orderId, CancellationToken cancellationToken = default);

    Task HandleVerifiedEventAsync(
        string eventId, string eventType, string paymentIntentId,
        CancellationToken cancellationToken = default);
}
