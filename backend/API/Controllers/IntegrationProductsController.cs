using System.Text.Json;
using API.RequestHelpers;
using Core.Entities;
using Core.Interfaces;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/integrations/products")]
[Authorize(AuthenticationSchemes = API.Authentication.ApiKeyAuthenticationHandler.SchemeName)]
public class IntegrationProductsController(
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
        var cacheKey = $"products:v{version}:list:{query}";
        var cached = await cache.GetAsync<Pagination<Product>>(cacheKey);
        if (cached is not null)
            return Ok(cached);

        var specification = new ProductSpecification(productParams);
        var products = await repository.ListAsync(specification);
        var count = await repository.CountAsync(specification);
        var result = new Pagination<Product>(
            productParams.PageIndex,
            productParams.PageSize,
            count,
            products);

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

        var product = await repository.GetByIdAsync(id);
        if (product is null)
            return NotFound();

        await cache.SetAsync(cacheKey, product, CacheDuration);
        return Ok(product);
    }

    [HttpGet("brands")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetBrands()
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var cacheKey = $"products:v{version}:brands";
        var cached = await cache.GetAsync<IReadOnlyList<string>>(cacheKey);
        if (cached is not null)
            return Ok(cached);

        var brands = await repository.ListAsync(new BrandListSpecification());
        await cache.SetAsync(cacheKey, brands, CacheDuration);
        return Ok(brands);
    }

    [HttpGet("types")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetTypes()
    {
        var version = await cache.GetAsync<long?>(CacheVersionKey) ?? 0;
        var cacheKey = $"products:v{version}:types";
        var cached = await cache.GetAsync<IReadOnlyList<string>>(cacheKey);
        if (cached is not null)
            return Ok(cached);

        var types = await repository.ListAsync(new TypeListSpecification());
        await cache.SetAsync(cacheKey, types, CacheDuration);
        return Ok(types);
    }
}
