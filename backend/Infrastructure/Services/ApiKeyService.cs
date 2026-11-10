using System.Security.Cryptography;
using System.Text;
using Core.Entities;
using Core.Interfaces;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace Infrastructure.Services;

public class ApiKeyService : IApiKeyService
{
    private static readonly TimeSpan ThrottleWindow = TimeSpan.FromMinutes(5);
    private const string LastUsedThrottleKeyPrefix = "api-key:last-used:";

    private readonly StoreContext _context;
    private readonly IDatabase _redis;
    private readonly ILogger<ApiKeyService> _logger;

    public ApiKeyService(
        StoreContext context,
        IConnectionMultiplexer redis,
        ILogger<ApiKeyService> logger)
    {
        _context = context;
        _redis = redis.GetDatabase();
        _logger = logger;
    }

    public string GenerateApiKey()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToBase64String(bytes)
            .Replace("+", "-")
            .Replace("/", "_")
            .TrimEnd('=');
    }

    public string HashApiKey(string key)
    {
        var bytes = Encoding.UTF8.GetBytes(key);
        return Convert.ToBase64String(SHA256.HashData(bytes));
    }

    public Task<ApiKey?> ValidateApiKeyAsync(string key)
    {
        var hash = HashApiKey(key);
        return _context.Apikeys
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.KeyHash == hash && item.IsActive);
    }

    public async Task<bool> UpdateLastUsedAsync(int id)
    {
        var throttleKey = $"{LastUsedThrottleKeyPrefix}{id}";
        var claimToken = Guid.NewGuid().ToString("N");

        try
        {
            // SET NX is atomic: only one API instance can claim this key
            // during the five-minute throttling window.
            var acquired = await _redis.StringSetAsync(
                throttleKey,
                claimToken,
                ThrottleWindow,
                When.NotExists);

            if (!acquired)
                return false;
        }
        catch (Exception exception)
        {
            // Do not block authentication if Redis telemetry coordination fails.
            _logger.LogWarning(exception,
                "Could not acquire LastUsedAt throttle for API key {ApiKeyId}", id);
            return false;
        }

        try
        {
            var timestamp = DateTime.UtcNow;
            var rows = await _context.Apikeys
                .Where(key => key.Id == id && key.IsActive)
                .ExecuteUpdateAsync(setters =>
                    setters.SetProperty(key => key.LastUsedAt, timestamp));

            if (rows == 0)
                await ReleaseThrottleAsync(throttleKey, claimToken);

            return rows > 0;
        }
        catch (Exception exception)
        {
            // Release only our own claim so another request can retry.
            await ReleaseThrottleAsync(throttleKey, claimToken);
            _logger.LogWarning(exception,
                "Failed to update LastUsedAt for API key {ApiKeyId}", id);
            return false;
        }
    }

    private async Task ReleaseThrottleAsync(string key, string claimToken)
    {
        const string releaseScript = """
            if redis.call('GET', KEYS[1]) == ARGV[1] then
                return redis.call('DEL', KEYS[1])
            end
            return 0
            """;

        try
        {
            await _redis.ScriptEvaluateAsync(
                releaseScript,
                new RedisKey[] { key },
                new RedisValue[] { claimToken });
        }
        catch (Exception exception)
        {
            _logger.LogWarning(exception,
                "Could not release LastUsedAt throttle key {ThrottleKey}", key);
        }
    }
}
