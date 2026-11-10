using System.Text.Json;
using API.Authentication;
using API.RequestHelpers;
using Core.Entities;
using Core.Interfaces;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

/// <summary>
/// Read-only endpoints intended for external integrations authenticated with an API key.
/// </summary>
[ApiController]
[Route("api/external/products")]
[Authorize(AuthenticationSchemes = ApiKeyAuthenticationHandler.SchemeName)]
public class ExternalProductsController(
    IGenericRepository<Product> repository,
    ICacheService cache) : ControllerBase
{
    private const string CacheVersionKey = "products:cache-version";
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(5);

    [HttpGet]
    public async Task<ActionResult<Pagination<Product>>> GetProducts(
        [FromQuery] ProductSpecParams productParams)
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var query = JsonSerializer.Serialize(productParams);
        var key = $"products:v{version}:list:{query}";
        var cached = await cache.GetAsync<Pagination<Product>>(key);
        if (cached is not null)
            return Ok(cached);

        var spec = new ProductSpecification(productParams);
        var items = await repository.ListAsync(spec);
        var count = await repository.CountAsync(spec);
        var result = new Pagination<Product>(
            productParams.PageIndex, productParams.PageSize, count, items);

        await cache.SetAsync(key, result, CacheDuration);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Product>> GetProduct(int id)
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var key = $"products:v{version}:item:{id}";
        var cached = await cache.GetAsync<Product>(key);
        if (cached is not null)
            return Ok(cached);

        var product = await repository.GetByIdAsync(id);
        if (product is null)
            return NotFound();

        await cache.SetAsync(key, product, CacheDuration);
        return Ok(product);
    }
}