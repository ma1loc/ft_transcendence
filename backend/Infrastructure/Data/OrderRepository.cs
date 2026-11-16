using Core.Entities;
using Core.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

public class OrderRepository : GenericRepository<Order>, IOrderRepository
{
    private readonly StoreContext _context;

    public OrderRepository(StoreContext context) : base(context)
    {
        _context = context;
    }

    public async Task<Order?> GetOrderByIdAsync(int id, string? buyerId = null)
    {
        var query = _context.Orders
            .Include(o => o.SellerOrders)
                .ThenInclude(so => so.OrderItems)
            .Include(o => o.DeliveryMethod)
            .AsSplitQuery();

        if (!string.IsNullOrWhiteSpace(buyerId))
            query = query.Where(o => o.BuyerId == buyerId);

        return await query.FirstOrDefaultAsync(o => o.Id == id);
    }

    public async Task<Order?> GetOrderByCheckoutIdAsync(Guid checkoutId, string buyerId)
    {
        return await _context.Orders
            .Include(o => o.SellerOrders)
                .ThenInclude(so => so.OrderItems)
            .Include(o => o.DeliveryMethod)
            .AsSplitQuery()
            .FirstOrDefaultAsync(o => o.CheckoutId == checkoutId && o.BuyerId == buyerId);
    }

    public async Task<IReadOnlyList<Order>> GetOrdersForBuyerAsync(string buyerId)
    {
        return await _context.Orders
            .Where(o => o.BuyerId == buyerId)
            .Include(o => o.SellerOrders)
                .ThenInclude(so => so.OrderItems)
            .Include(o => o.DeliveryMethod)
            .OrderByDescending(o => o.OrderDate)
            .AsSplitQuery()
            .ToListAsync();
    }

    public async Task<IReadOnlyList<SellerOrder>> GetSellerOrdersForSellerAsync(string sellerId)
    {
        return await _context.SellerOrders
            .Where(so => so.SellerId == sellerId)
            .Include(so => so.OrderItems)
            .Include(so => so.Order)
            .OrderByDescending(so => so.Order.OrderDate)
            .AsSplitQuery()
            .ToListAsync();
    }

    public async Task<SellerOrder?> GetSellerOrderByIdAsync(int sellerOrderId, string sellerId)
    {
        return await _context.SellerOrders
            .Include(so => so.OrderItems)
            .Include(so => so.Order)
            .FirstOrDefaultAsync(so => so.Id == sellerOrderId && so.SellerId == sellerId);
    }
}
