using System;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace API.Controllers;


[Authorize]
public class CartController(ICartService cartService) : BaseApiController
{

    private string? GetCartKey()
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        return string.IsNullOrEmpty(userId)
            ? null
            : $"cart:user:{userId}";
    }

    [HttpGet]
    public async Task<ActionResult<ShoppingCart>> GetCart()
    {
        var key = GetCartKey();

        if (key is null)
            return Unauthorized();
        
        var cart = await cartService.GetCartAsync(key);

        return Ok(cart ?? new ShoppingCart { Id = key });
    }

    [HttpPost]
    public async Task<ActionResult<ShoppingCart>> UpdateCart(ShoppingCart cart)
    {
        var key = GetCartKey();

        if (key is null)
            return Unauthorized();

        // Never trust the cart ID provided by the client.
        cart.Id = key;

        var updatedCart = await cartService.SetCartAsync(cart);

        if (updatedCart is null)
            return StatusCode(503);

        return Ok(updatedCart);
    }
    
    [HttpDelete]
    public async Task<IActionResult> DeleteCart()
    {
        var key = GetCartKey();

        if (key is null)
            return Unauthorized();

        await cartService.DeleteCartAsync(key);

        return NoContent();
    }
}

