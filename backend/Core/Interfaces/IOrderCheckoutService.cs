using Core.Entities;

namespace Core.Interfaces;

public sealed record CheckoutResult(Order? Order, string? Failure, bool Created = false);

public interface IOrderCheckoutService
{
    Task<CheckoutResult> CreateAsync(
        string buyerId, Guid checkoutId, OrderAddress shippingAddress,
        CancellationToken cancellationToken = default);
}
