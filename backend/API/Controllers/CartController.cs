using System.Security.Claims;
using API.DTOs;
using Core.Entities;
using Core.Interfaces;
using Core.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Authorize]
public class CartController(ICartService cartService) : BaseApiController
{
    private string? GetCartKey()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return string.IsNullOrEmpty(userId) ? null : $"cart:user:{userId}";
    }

    [HttpGet]
    public async Task<ActionResult<ShoppingCart>> GetCart()
    {
        var key = GetCartKey();
        if (key is null)
        {
            return Unauthorized();
        }

        var result = await cartService.GetRefreshedCartAsync(key);
        return MapResult(result);
    }

    [HttpPost("commands")]
    public async Task<ActionResult<ShoppingCart>> ExecuteCommand([FromBody] CartCommandDto dto)
    {
        var key = GetCartKey();
        if (key is null)
        {
            return Unauthorized();
        }

        var command = new CartCommand(
            dto.Type,
            dto.ExpectedRevision,
            dto.ProductId,
            dto.Amount,
            dto.Quantity,
            dto.HasDeliveryMethodId,
            dto.DeliveryMethodId);

        var result = await cartService.ExecuteCommandAsync(key, command);
        return MapResult(result);
    }

    private ActionResult<ShoppingCart> MapResult(CartCommandResult result)
    {
        return result.Status switch
        {
            CartCommandStatus.Ok => Ok(result.Cart),
            CartCommandStatus.BadRequest => BadRequest(result.Error),
            CartCommandStatus.Conflict => Conflict(result.Cart),
            CartCommandStatus.Unavailable => StatusCode(503),
            _ => StatusCode(503)
        };
    }
}
