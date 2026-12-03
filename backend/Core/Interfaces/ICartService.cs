using Core.Entities;
using Core.Models;

namespace Core.Interfaces;

public interface ICartService
{
    Task<ShoppingCart?> GetCartAsync(string key);
    Task<bool> DeleteCartAsync(string key);
    Task<CartCommandResult> GetRefreshedCartAsync(string key);
    Task<CartCommandResult> ExecuteCommandAsync(string key, CartCommand command);
}
