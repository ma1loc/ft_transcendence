using Core.Entities;
using Core.Models;

namespace Core.Interfaces;

public interface ICartService
{
    Task<ShoppingCart?> GetCartAsync(string userId);
    Task<CartResult> GetCartResultAsync(string userId);
    Task<CartResult> AddItemAsync(string userId, int productId, int amount);
    Task<CartResult> SetItemQuantityAsync(string userId, int productId, int quantity);
    Task<CartResult> RemoveItemAsync(string userId, int productId);
    Task<CartResult> SetDeliveryMethodAsync(string userId, int? deliveryMethodId);
    Task<CartResult> ClearCartAsync(string userId);
    Task<CartResult> RemoveOrderedItemsAsync(string userId, IEnumerable<(int ProductId, int Quantity)> orderedItems);
}
