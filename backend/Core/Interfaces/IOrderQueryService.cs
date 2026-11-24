using Core.Entities;

namespace Core.Interfaces;

// Read-only order queries. Checkout creation belongs to the separate ordering workflow.
public sealed record BuyerOrderCounts(int All, int InProgress, int Delivered, int Cancelled);

public interface IOrderQueryService
{
    Task<Order?> GetByIdForBuyerAsync(
        int orderId,
        string buyerId,
        CancellationToken cancellationToken = default);

    Task<(IReadOnlyList<Order> Orders, int TotalCount)> GetForBuyerAsync(
        string buyerId,
        int pageIndex,
        int pageSize,
        string? status,
        CancellationToken cancellationToken = default);

    Task<BuyerOrderCounts> GetCountsForBuyerAsync(
        string buyerId, CancellationToken cancellationToken = default);
}
