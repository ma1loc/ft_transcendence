using Core.Entities;
using Core.Enums;

namespace Core.Interfaces;

public sealed record CheckoutResult(Order? Order, string? Failure, CheckoutFailure? FailureKind = null, bool Created = false);

public interface IOrderCheckoutService
{
    Task<CheckoutResult> CreateAsync(
        string buyerId, Guid checkoutId, OrderAddress shippingAddress,
        CancellationToken cancellationToken = default);
}
