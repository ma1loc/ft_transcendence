using Core.Entities;
using Core.Interfaces;

namespace Infrastructure.Services;

public class CartService(ICacheService cache) : ICartService
{
    private static readonly TimeSpan CartExpiration = TimeSpan.FromDays(30);

    public async Task<bool> DeleteCartAsync(string key)
    {
        return await cache.DeleteAsync(key);
    }

    public async Task<ShoppingCart?> GetCartAsync(string key)
    {
        return await cache.GetAsync<ShoppingCart>(key);
    }

    public async Task<ShoppingCart?> SetCartAsync(ShoppingCart cart)
    {
        await cache.SetAsync(cart.Id, cart, CartExpiration);
        return await GetCartAsync(cart.Id);
    }
}
