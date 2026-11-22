using System;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using API.DTOs;
namespace API.Controllers;


[Authorize]
public class CartController(ICartService cartService, IGenericRepository<Product> productRepository,IGenericRepository<DeliveryMethod> deliveryRepository) : BaseApiController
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
    public async Task<ActionResult<ShoppingCart>> UpdateCart([FromBody] CartUpdateDto dto)
    {
        var key = GetCartKey();

        if (key is null)
            return Unauthorized();

        if (dto.Items is null || dto.Items.Count > 50 ||
            dto.Items.Any(x => x is null))
            return BadRequest("Invalid cart size");

        if (dto.Items.Select(x => x.ProductId).Distinct().Count()
            != dto.Items.Count)
            return BadRequest("Duplicate products are not allowed");

        if (dto.Items.Any(x => x.ProductId <= 0 || x.Quantity < 1 || x.Quantity > 99))
            return BadRequest("Product IDs and quantities are invalid.");

        if (dto.DeliveryMethodId is < 1)
            return BadRequest("Invalid delivery method.");

        var items = new List<CartItem>();

        foreach (var requested in dto.Items)
        {
            var product = await productRepository
                .GetByIdAsync(requested.ProductId);

            if (product is null)
                return BadRequest($"Product {requested.ProductId} not found");

            if (product.Price < 0)
                return BadRequest("Invalid product price.");

            if (requested.Quantity < 1 ||
                requested.Quantity > product.QuantityInStock)
                return BadRequest($"Invalid quantity for product {product.Id}");

            items.Add(new CartItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                Price = product.Price,
                Quantity = requested.Quantity,
                PictureUrl = product.Images.OrderBy(image => image.SortOrder).ThenBy(image => image.Id)
                    .FirstOrDefault()?.Url ?? string.Empty,
                Brand = product.Brand,
                Type = product.Type
            });
        }

        if (dto.DeliveryMethodId is int deliveryId)
        {
            var delivery = await deliveryRepository.GetByIdAsync(deliveryId);
            if (delivery is null || delivery.Price < 0)
                return BadRequest("Invalid delivery method");
        }

        // Cart contents and delivery choice may have changed. Never reuse a
        // PaymentIntent/client secret for an amount that has not been revalidated.
        // The payment flow will create or update the intent using fresh totals.
        var cart = new ShoppingCart
        {
            Id = key,
            Items = items,
            DeliveryMethodId = dto.DeliveryMethodId
        };

        var saved = await cartService.SetCartAsync(cart);

        return saved is null ? StatusCode(503) : Ok(saved);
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

