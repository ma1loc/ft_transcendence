using System.Text.Json;
using Core.Interfaces;
using StackExchange.Redis;

namespace Infrastructure.Services;

public sealed class RedisCacheService(IConnectionMultiplexer redis) : ICacheService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<T?> GetAsync<T>(string key)
    {
        var value = await redis.GetDatabase().StringGetAsync(key);
        if (value.IsNullOrEmpty)
            return default;

        return JsonSerializer.Deserialize<T>(value.ToString(), JsonOptions);
    }

    public async Task SetAsync<T>(string key, T value, TimeSpan expiration)
    {
        var json = JsonSerializer.Serialize(value, JsonOptions);
        await redis.GetDatabase().StringSetAsync(key, json, expiration);
    }

    public Task<long> IncrementAsync(string key)
        => redis.GetDatabase().StringIncrementAsync(key);
    
    public Task<bool> DeleteAsync(string key)
        => redis.GetDatabase().KeyDeleteAsync(key);
}