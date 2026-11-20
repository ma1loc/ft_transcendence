using System.Text.Json;
using Core.Interfaces;
using Core.Specifications;

namespace API.Extensions;

public static class ProductCacheExtensions
{
    private const string CacheVersionKey = "products:cache-version";

    public static readonly TimeSpan CacheDuration =
        TimeSpan.FromMinutes(5);

    public static async Task<long> GetProductCacheVersionAsync(
        this ICacheService cache)
    {
        return await cache.GetAsync<long>(CacheVersionKey);
    }

    public static string GetProductListCacheKey(
        long version,
        ProductSpecParams productParams)
    {
        var query = JsonSerializer.Serialize(productParams);

        return $"products:images:v{version}:list:{query}";
    }

    public static string GetProductItemCacheKey(
        long version,
        int id)
    {
        return $"products:images:v{version}:item:{id}";
    }

    public static string GetProductBrandsCacheKey(long version)
    {
        return $"products:images:v{version}:brands";
    }

    public static string GetProductTypesCacheKey(long version)
    {
        return $"products:images:v{version}:types";
    }

    public static Task<long> ClearProductCacheAsync(
        this ICacheService cache)
    {
        return cache.IncrementAsync(CacheVersionKey);
    }
}
