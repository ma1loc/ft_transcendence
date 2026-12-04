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

    private const string CompareAndSetByRevisionScript = """
        local current = redis.call('GET', KEYS[1])
        local currentRev = ''
        if current then
            local ok, parsed = pcall(cjson.decode, current)
            if not ok or type(parsed) ~= 'table' then
                return {-1}
            end
            local rev = parsed['revision']
            if rev ~= nil and rev ~= cjson.null and rev ~= '' then
                if type(rev) ~= 'string' then
                    return {-1}
                end
                currentRev = rev
            end
        end
        if currentRev ~= ARGV[1] then
            return {0, current or ''}
        end
        redis.call('SET', KEYS[1], ARGV[2], 'PX', tonumber(ARGV[3]))
        return {1}
        """;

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

    public async Task<CacheCompareAndSetResult<T>> CompareAndSetByRevisionAsync<T>(
        string key,
        string? expectedRevision,
        T value,
        TimeSpan expiration)
    {
        if (!redis.IsConnected)
        {
            return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Unavailable);
        }

        try
        {
            var json = JsonSerializer.Serialize(value, JsonOptions);
            var expirationMs = Math.Max(1L, (long)expiration.TotalMilliseconds);
            var keys = new RedisKey[] { key };
            var args = new RedisValue[]
            {
                expectedRevision ?? string.Empty,
                json,
                expirationMs
            };

            var rawResult = await redis.GetDatabase().ScriptEvaluateAsync(
                CompareAndSetByRevisionScript,
                keys,
                args);
            if (rawResult.IsNull)
            {
                return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Unavailable);
            }

            var values = (RedisResult[]?)rawResult;
            if (values is null || values.Length == 0)
            {
                return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Unavailable);
            }

            var status = (int)values[0];
            if (status == 1)
            {
                return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Saved);
            }

            if (status == 0)
            {
                var currentJson = values.Length > 1 ? (string?)values[1] : null;
                if (string.IsNullOrEmpty(currentJson))
                {
                    return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Conflict);
                }

                var current = JsonSerializer.Deserialize<T>(currentJson, JsonOptions);
                if (current is null)
                {
                    return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Unavailable);
                }

                return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Conflict, current);
            }

            return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Unavailable);
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException or JsonException)
        {
            logger.LogWarning(exception, "Cache compare-and-set failed for {CacheKey}", key);
            return new CacheCompareAndSetResult<T>(CacheCompareAndSetStatus.Unavailable);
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
            var db = redis.GetDatabase();
            await db.HashSetAsync(key, field, value);
            await db.KeyExpireAsync(key, expiration);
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
            var db = redis.GetDatabase();
            var next = await db.HashIncrementAsync(key, field, value);
            await db.KeyExpireAsync(key, expiration);
            return next;
        }
        catch (Exception exception) when (exception is RedisException or RedisTimeoutException)
        {
            logger.LogWarning(exception, "Cache hash increment failed for {CacheKey}", key);
            return null;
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
