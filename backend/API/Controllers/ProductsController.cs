using System.Security.Claims;
using System.Text.Json;
using API.DTOs;
using API.RequestHelpers;
using Core.Entities;
using Core.Interfaces;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

public class ProductsController(
    IGenericRepository<Product> repo,
    UserManager<AppUser> userManager,
    ICacheService cache) : BaseApiController
{
    private const string CacheVersionKey = "products:cache-version";
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(5);

    [HttpGet]
    public async Task<ActionResult> GetProducts([FromQuery] ProductSpecParams productParams)
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var query = JsonSerializer.Serialize(productParams);
        var cacheKey = $"products:v{version}:list:{query}";
        var cached = await cache.GetAsync<Pagination<Product>>(cacheKey);
        if (cached is not null)
            return Ok(cached);

        var spec = new ProductSpecification(productParams);
        var items = await repo.ListAsync(spec);
        var count = await repo.CountAsync(spec);
        var result = new Pagination<Product>(
            productParams.PageIndex, productParams.PageSize, count, items);

        await cache.SetAsync(cacheKey, result, CacheDuration);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Product>> GetProduct(int id)
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var cacheKey = $"products:v{version}:item:{id}";
        var cached = await cache.GetAsync<Product>(cacheKey);
        if (cached is not null)
            return Ok(cached);

        var product = await repo.GetByIdAsync(id);
        if (product == null)
            return NotFound();

        await cache.SetAsync(cacheKey, product, CacheDuration);
        return Ok(product);
    }

    [Authorize(AuthenticationSchemes = "Identity.Bearer")]
    [HttpPost]
    public async Task<ActionResult<Product>> CreateProduct(CreateProductDto request)
    {
        var userId = userManager.GetUserId(User);
        if (userId is null)
            return Unauthorized();

        var product = new Product
        {
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            Price = request.Price,
            PictureUrl = request.PictureUrl.Trim(),
            Type = request.Type.Trim(),
            Brand = request.Brand.Trim(),
            QuantityInStock = request.QuantityInStock,
            OwnerId = userId
        };

        repo.Add(product);
        if (!await repo.SaveAllAsync())
            return BadRequest("Problem creating product");

        await InvalidateProductCacheAsync();
        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
    }

    [Authorize(AuthenticationSchemes = "Identity.Bearer")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateProduct(int id, CreateProductDto request)
    {
        var userId = userManager.GetUserId(User);
        if (userId is null)
            return Unauthorized();

        var product = await repo.GetByIdAsync(id);
        if (product is null)
            return NotFound();

        if (product.OwnerId is null || product.OwnerId != userId)
            return Forbid();

        product.Name = request.Name.Trim();
        product.Description = request.Description.Trim();
        product.Price = request.Price;
        product.PictureUrl = request.PictureUrl.Trim();
        product.Type = request.Type.Trim();
        product.Brand = request.Brand.Trim();
        product.QuantityInStock = request.QuantityInStock;

        if (!await repo.SaveAllAsync())
            return BadRequest("Problem updating product");

        await InvalidateProductCacheAsync();
        return NoContent();
    }

    [Authorize(AuthenticationSchemes = "Identity.Bearer")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var userId = userManager.GetUserId(User);
        if (userId is null)
            return Unauthorized();

        var product = await repo.GetByIdAsync(id);
        if (product is null)
            return NotFound();

        if (product.OwnerId is null || product.OwnerId != userId)
            return Forbid();

        repo.Remove(product);
        if (!await repo.SaveAllAsync())
            return BadRequest("Problem deleting product");

        await InvalidateProductCacheAsync();
        return NoContent();
    }

    [HttpGet("brands")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetBrands()
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var key = $"products:v{version}:brands";
        var cached = await cache.GetAsync<IReadOnlyList<string>>(key);
        if (cached is not null)
            return Ok(cached);

        var result = await repo.ListAsync(new BrandListSpecification());
        await cache.SetAsync(key, result, CacheDuration);
        return Ok(result);
    }

    [HttpGet("types")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetTypes()
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var key = $"products:v{version}:types";
        var cached = await cache.GetAsync<IReadOnlyList<string>>(key);
        if (cached is not null)
            return Ok(cached);

        var result = await repo.ListAsync(new TypeListSpecification());
        await cache.SetAsync(key, result, CacheDuration);
        return Ok(result);
    }

    private Task<long> InvalidateProductCacheAsync()
        => cache.IncrementAsync(CacheVersionKey);
}