using Core.Entities;

namespace Core.Interfaces;

public interface IOrderRepository : IGenericRepository<Order>
{
    Task<Order?> GetOrderByIdAsync(int id, string? buyerId = null);

    Task<Order?> GetOrderByCheckoutIdAsync(Guid checkoutId, string buyerId);

    Task<IReadOnlyList<Order>> GetOrdersForBuyerAsync(string buyerId);

    Task<IReadOnlyList<SellerOrder>> GetSellerOrdersForSellerAsync(string sellerId);

    Task<SellerOrder?> GetSellerOrderByIdAsync(int sellerOrderId, string sellerId);
}
