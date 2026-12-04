using Core.Entities;
using Core.Models;

namespace Core.Interfaces;

public interface ICartService
{
    Task<ShoppingCart?> GetCartAsync(string userId);
    Task<CartCommandResult> GetRefreshedCartAsync(string userId);
    Task<CartCommandResult> ExecuteCommandAsync(string userId, CartCommand command);
    Task<CartCommandResult> ClearRevisionAsync(string userId, string? expectedRevision);
}
