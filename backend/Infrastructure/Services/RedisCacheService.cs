using System.Text.Json;
using Core.Interfaces;
using Core.Models;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace Infrastructure.Services;

public sealed class RedisCacheService(
    IConnectionMultiplexer redis,
    ILogger<RedisCacheService> logger) : ICacheService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<T?> GetAsync<T>(string key)
    {
        if (!redis.IsConnected)
        {
            return default;
        }

        try
        {
            var value = await redis.GetDatabase().StringGetAsync(key);
            if (value.IsNullOrEmpty)
            {
                return default;
            }

            return JsonSerializer.Deserialize<T>(value.ToString(), JsonOptions);
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache read failed for {CacheKey}", key);
            return default;
        }
    }

    public async Task<CacheReadResult<T>> TryGetAsync<T>(string key)
    {
        if (!redis.IsConnected)
        {
            return new CacheReadResult<T>(CacheReadStatus.Unavailable);
        }

        try
        {
            var value = await redis.GetDatabase().StringGetAsync(key);
            if (value.IsNullOrEmpty)
            {
                return new CacheReadResult<T>(CacheReadStatus.Missing);
            }

            var parsed = JsonSerializer.Deserialize<T>(value.ToString(), JsonOptions);
            if (parsed is null)
            {
                return new CacheReadResult<T>(CacheReadStatus.Unavailable);
            }

            return new CacheReadResult<T>(CacheReadStatus.Found, parsed);
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException or JsonException)
        {
            logger.LogWarning(exception, "Cache read failed for {CacheKey}", key);
            return new CacheReadResult<T>(CacheReadStatus.Unavailable);
        }
    }

    public async Task SetAsync<T>(string key, T value, TimeSpan expiration)
    {
        if (!redis.IsConnected)
        {
            return;
        }

        try
        {
            var json = JsonSerializer.Serialize(value, JsonOptions);
            await redis.GetDatabase().StringSetAsync(key, json, expiration);
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache write failed for {CacheKey}", key);
        }
    }

    public async Task<long> IncrementAsync(string key)
    {
        if (!redis.IsConnected)
        {
            return 0;
        }

        try
        {
            return await redis.GetDatabase().StringIncrementAsync(key);
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache increment failed for {CacheKey}", key);
            return 0;
        }
    }

    public async Task<bool> DeleteAsync(string key)
    {
        if (!redis.IsConnected)
        {
            return false;
        }

        try
        {
            return await redis.GetDatabase().KeyDeleteAsync(key);
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache delete failed for {CacheKey}", key);
            return false;
        }
    }

    public async Task<Dictionary<string, string>?> HashGetAllAsync(string key)
    {
        if (!redis.IsConnected)
        {
            return null;
        }

        try
        {
            var entries = await redis.GetDatabase().HashGetAllAsync(key);
            var result = new Dictionary<string, string>(entries.Length, StringComparer.Ordinal);
            foreach (var entry in entries)
            {
                if (!entry.Name.IsNullOrEmpty && !entry.Value.IsNullOrEmpty)
                {
                    result[entry.Name.ToString()] = entry.Value.ToString();
                }
            }

            return result;
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache hash read failed for {CacheKey}", key);
            return null;
        }
    }

    public async Task<string?> HashGetAsync(string key, string field)
    {
        if (!redis.IsConnected)
        {
            return null;
        }

        try
        {
            var value = await redis.GetDatabase().HashGetAsync(key, field);
            return value.IsNullOrEmpty ? null : value.ToString();
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache hash field read failed for {CacheKey}", key);
            return null;
        }
    }

    public async Task<bool> HashSetAsync(string key, string field, string value, TimeSpan expiration)
    {
        if (!redis.IsConnected)
        {
            return false;
        }

        try
        {
            var database = redis.GetDatabase();
            await database.HashSetAsync(key, field, value);
            await database.KeyExpireAsync(key, expiration);
            return true;
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache hash write failed for {CacheKey}", key);
            return false;
        }
    }

    public async Task<long?> HashIncrementAsync(string key, string field, long value, TimeSpan expiration)
    {
        if (!redis.IsConnected)
        {
            return null;
        }

        try
        {
            var database = redis.GetDatabase();
            var newValue = await database.HashIncrementAsync(key, field, value);
            await database.KeyExpireAsync(key, expiration);
            return newValue;
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache hash increment failed for {CacheKey}", key);
            return null;
        }
    }

    public async Task<bool> HashDecrementOrDeleteAsync(string key, string field, int amount, TimeSpan expiration)
    {
        if (!redis.IsConnected)
        {
            return false;
        }

        try
        {
            var database = redis.GetDatabase();

            for (var attempt = 0; attempt < 5; attempt++)
            {
                var savedValue = await database.HashGetAsync(key, field);
                if (savedValue.IsNullOrEmpty || !int.TryParse(savedValue.ToString(), out var current))
                {
                    return true;
                }

                var remaining = current - amount;
                var transaction = database.CreateTransaction();
                transaction.AddCondition(Condition.HashEqual(key, field, savedValue));

                if (remaining <= 0)
                {
                    _ = transaction.HashDeleteAsync(key, field);
                }
                else
                {
                    _ = transaction.HashSetAsync(key, field, remaining.ToString());
                    _ = transaction.KeyExpireAsync(key, expiration);
                }

                if (await transaction.ExecuteAsync())
                {
                    return true;
                }
            }

            logger.LogWarning("Cache hash decrement exceeded retries for {CacheKey} {Field}", key, field);
            return false;
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache hash decrement failed for {CacheKey}", key);
            return false;
        }
    }

    public async Task<bool> HashDeleteAsync(string key, string field)
    {
        if (!redis.IsConnected)
        {
            return false;
        }

        try
        {
            await redis.GetDatabase().HashDeleteAsync(key, field);
            return true;
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache hash delete failed for {CacheKey}", key);
            return false;
        }
    }
}
