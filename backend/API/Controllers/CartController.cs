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
    private string? GetUserId()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return string.IsNullOrEmpty(userId) ? null : userId;
    }

    [HttpGet]
    public async Task<ActionResult<ShoppingCart>> GetCart()
    {
        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var result = await cartService.GetRefreshedCartAsync(userId);
        return MapResult(result);
    }

    [HttpPost("commands")]
    public async Task<ActionResult<ShoppingCart>> ExecuteCommand([FromBody] CartCommandDto dto)
    {
        var userId = GetUserId();
        if (userId is null)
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

        var result = await cartService.ExecuteCommandAsync(userId, command);
        return MapResult(result);
    }

    private ActionResult<ShoppingCart> MapResult(CartCommandResult result)
    {
        return result.Status switch
        {
            CartCommandStatus.Ok => Ok(result.Cart),
            CartCommandStatus.BadRequest => BadRequest(result.Error),
            CartCommandStatus.CartFull => BadRequest(new { code = "cartFull", message = result.Error }),
            CartCommandStatus.Conflict => Conflict(result.Cart),
            CartCommandStatus.Unavailable => StatusCode(503),
            _ => StatusCode(503)
        };
    }
}
