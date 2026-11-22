using Core.Entities;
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
            .AsSplitQuery()
            .SingleOrDefaultAsync(cancellationToken);
    }

    public async Task<(IReadOnlyList<Order> Orders, int TotalCount)> GetForBuyerAsync(
        string buyerId,
        int pageIndex,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = context.Orders.AsNoTracking()
            .Where(o => o.BuyerId == buyerId);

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
}
