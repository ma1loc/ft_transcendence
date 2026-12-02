using API.DTOs;
using Core.Entities;
using Core.Interfaces;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace API.Controllers;

[Authorize]
public class CartController(
    ICartService cartService,
    IGenericRepository<Product> productRepository,
    IGenericRepository<DeliveryMethod> deliveryRepository) : BaseApiController
{
    private string? GetCartKey()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return string.IsNullOrEmpty(userId) ? null : $"cart:user:{userId}";
    }

    // Load all cart products in one query. The specification also excludes
    // products belonging to deleted sellers.
    private async Task<Dictionary<int, Product>> LoadCartProductsAsync(
        IEnumerable<int> productIds)
    {
        var ids = productIds.Distinct().Take(50).ToList();
        if (ids.Count == 0)
            return [];

        var spec = new ProductSpecification(new ProductSpecParams
        {
            Ids = ids.Select(id => id.ToString()).ToList(),
            PageSize = 50
        });

        var products = await productRepository.ListAsync(spec);
        return products.ToDictionary(product => product.Id);
    }

    [HttpGet]
    public async Task<ActionResult<ShoppingCart>> GetCart()
    {
        var key = GetCartKey();
        if (key is null)
            return Unauthorized();

        var cart = await cartService.GetCartAsync(key) ?? new ShoppingCart { Id = key };
        var products = await LoadCartProductsAsync(cart.Items.Select(item => item.ProductId));

        // Refresh the visible product data, but preserve saved quantities and
        // retain missing-product lines so the user can still see them.
        foreach (var item in cart.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var product))
                continue;

            item.ProductName = product.Name;
            item.Price = product.Price;
            item.PictureUrl = product.Images
                .OrderBy(image => image.SortOrder)
                .ThenBy(image => image.Id)
                .FirstOrDefault()?.Url ?? string.Empty;
            item.Brand = product.Brand;
            item.Type = product.Type;
        }

        return Ok(cart);
    }

    [HttpPost]
    public async Task<ActionResult<ShoppingCart>> UpdateCart([FromBody] CartUpdateDto dto)
    {
        var key = GetCartKey();
        if (key is null)
            return Unauthorized();

        // [ApiController] validates Items required/max 50 and the item
        // ProductId/Quantity ranges using CartUpdateDto data annotations.
        if (dto.Items.Any(item => item is null))
            return BadRequest("Invalid cart item.");

        if (dto.Items.Select(item => item.ProductId).Distinct().Count() != dto.Items.Count)
            return BadRequest("Duplicate products are not allowed");

        var products = await LoadCartProductsAsync(dto.Items.Select(item => item.ProductId));
        var items = new List<CartItem>();

        foreach (var requested in dto.Items)
        {
            // Missing, sold-out and deleted-seller products are dropped rather
            // than rejecting the entire cart update.
            if (!products.TryGetValue(requested.ProductId, out var product) ||
                product.QuantityInStock <= 0)
                continue;

            items.Add(new CartItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                Price = product.Price,
                Quantity = Math.Min(requested.Quantity, product.QuantityInStock),
                PictureUrl = product.Images
                    .OrderBy(image => image.SortOrder)
                    .ThenBy(image => image.Id)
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

        // Cart changes invalidate old payment metadata. A later payment flow
        // will create/update the PaymentIntent from fresh server-side totals.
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
