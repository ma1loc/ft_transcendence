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
        if (userId is null) return Unauthorized();

        var result = await cartService.GetCartResultAsync(userId);
        return MapResult(result);
    }

    [HttpPost("items")]
    public async Task<ActionResult<ShoppingCart>> AddItem([FromBody] AddCartItemDto dto)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var result = await cartService.AddItemAsync(userId, dto.ProductId, dto.Amount);
        return MapResult(result);
    }

    [HttpPut("items/{productId:int}")]
    public async Task<ActionResult<ShoppingCart>> SetItemQuantity(
        int productId,
        [FromBody] SetCartItemQuantityDto dto)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var result = await cartService.SetItemQuantityAsync(userId, productId, dto.Quantity);
        return MapResult(result);
    }

    [HttpDelete("items/{productId:int}")]
    public async Task<ActionResult<ShoppingCart>> RemoveItem(int productId)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var result = await cartService.RemoveItemAsync(userId, productId);
        return MapResult(result);
    }

    [HttpPut("delivery-method")]
    public async Task<ActionResult<ShoppingCart>> SetDeliveryMethod([FromBody] SetDeliveryMethodDto dto)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var result = await cartService.SetDeliveryMethodAsync(userId, dto.DeliveryMethodId);
        return MapResult(result);
    }

    [HttpDelete]
    public async Task<ActionResult<ShoppingCart>> ClearCart()
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var result = await cartService.ClearCartAsync(userId);
        return MapResult(result);
    }

    private ActionResult<ShoppingCart> MapResult(CartResult result)
    {
        return result.Status switch
        {
            CartStatus.Ok => Ok(result.Cart),
            CartStatus.BadRequest => BadRequest(result.Error),
            CartStatus.CartFull => BadRequest(new { code = "cartFull", message = result.Error }),
            CartStatus.Unavailable => StatusCode(503),
            _ => StatusCode(503)
        };
    }
}
