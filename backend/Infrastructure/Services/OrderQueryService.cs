using Core.Entities;
using Core.Enums;
using Core.Interfaces;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class OrderQueryService(StoreContext context) : IOrderQueryService
{
    public Task<Order?> GetByIdForBuyerAsync(
        int orderId,
        string buyerId,
        CancellationToken cancellationToken = default)
    {
        return context.Orders
            .AsNoTracking()
            .Where(o => o.Id == orderId && o.BuyerId == buyerId)
            .Include(o => o.SellerOrders)
                .ThenInclude(so => so.OrderItems)
            .Include(o => o.SellerOrders)
                .ThenInclude(so => so.Seller)
                    .ThenInclude(seller => seller.Avatar)
            .AsSplitQuery()
            .SingleOrDefaultAsync(cancellationToken);
    }

    public async Task<(IReadOnlyList<Order> Orders, int TotalCount)> GetForBuyerAsync(
        string buyerId,
        int pageIndex,
        int pageSize,
        string? status,
        CancellationToken cancellationToken = default)
    {
        var query = context.Orders.AsNoTracking()
            .Where(o => o.BuyerId == buyerId);

        query = FilterByStatus(query, status);
        var totalCount = await query.CountAsync(cancellationToken);

        // Unique secondary ordering is important with split queries + pagination.
        var page = await query
            .OrderByDescending(o => o.OrderDate)
            .ThenByDescending(o => o.Id)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .Include(o => o.SellerOrders)
                .ThenInclude(so => so.OrderItems)
            .AsSplitQuery()
            .ToListAsync(cancellationToken);

        return (page, totalCount);
    }
    // One status classifier is shared by both the paged list and chip counts.
    private static IQueryable<Order> FilterByStatus(IQueryable<Order> query, string? status)
    {
        return status switch
        {
            null or "" or "all" => query,
            "cancelled" => query.Where(o =>
                o.Status == OrderStatus.Cancelled ||
                o.Status == OrderStatus.Refunded ||
                (o.SellerOrders.Any() &&
                 o.SellerOrders.All(s => s.FulfillmentStatus == FulfillmentStatus.Cancelled))),
            "delivered" => query.Where(o =>
                o.Status == OrderStatus.Paid &&
                o.SellerOrders.Any(s => s.FulfillmentStatus == FulfillmentStatus.Delivered) &&
                o.SellerOrders.All(s =>
                    s.FulfillmentStatus == FulfillmentStatus.Delivered ||
                    s.FulfillmentStatus == FulfillmentStatus.Cancelled)),
            "inProgress" => query.Where(o =>
                ((o.Status == OrderStatus.PendingPayment ||
                  o.Status == OrderStatus.PaymentFailed) &&
                 !(o.SellerOrders.Any() &&
                   o.SellerOrders.All(s => s.FulfillmentStatus == FulfillmentStatus.Cancelled))) ||
                (o.Status == OrderStatus.Paid &&
                 (!o.SellerOrders.Any() ||
                  o.SellerOrders.Any(s =>
                      s.FulfillmentStatus == FulfillmentStatus.Pending ||
                      s.FulfillmentStatus == FulfillmentStatus.Processing ||
                      s.FulfillmentStatus == FulfillmentStatus.Shipped)))),
            _ => throw new ArgumentException("Unknown order status filter.", nameof(status))
        };
    }

    public async Task<BuyerOrderCounts> GetCountsForBuyerAsync(
        string buyerId, CancellationToken cancellationToken = default)
    {
        var query = context.Orders.AsNoTracking().Where(o => o.BuyerId == buyerId);

        return new BuyerOrderCounts(
            await query.CountAsync(cancellationToken),
            await FilterByStatus(query, "inProgress").CountAsync(cancellationToken),
            await FilterByStatus(query, "delivered").CountAsync(cancellationToken),
            await FilterByStatus(query, "cancelled").CountAsync(cancellationToken));
    }

}
