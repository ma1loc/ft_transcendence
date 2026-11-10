using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using Core.Entities;
using Core.Interfaces;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Services;

public class ApiKeyService : IApiKeyService
{
    private static readonly ConcurrentDictionary<int, long> LastUsedCache = new();
    private static readonly TimeSpan ThrottleWindow = TimeSpan.FromMinutes(5);
    private static long _callsSinceCleanup;

    private readonly StoreContext _context;
    private readonly ILogger<ApiKeyService> _logger;

    public ApiKeyService(StoreContext context, ILogger<ApiKeyService> logger)
    {
        _context = context;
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
        var nowTicks = DateTime.UtcNow.Ticks;
        var shouldWrite = false;

        var recordedTicks = LastUsedCache.AddOrUpdate(
            id,
            _ =>
            {
                shouldWrite = true;
                return nowTicks;
            },
            (_, previousTicks) =>
            {
                if (nowTicks - previousTicks >= ThrottleWindow.Ticks)
                {
                    shouldWrite = true;
                    return nowTicks;
                }

                return previousTicks;
            });

        if (!shouldWrite || recordedTicks != nowTicks)
            return false;

        if (Interlocked.Increment(ref _callsSinceCleanup) % 1024 == 0)
        {
            var cutoff = nowTicks - (ThrottleWindow.Ticks * 2);
            foreach (var entry in LastUsedCache)
            {
                if (entry.Value < cutoff)
                    ((ICollection<KeyValuePair<int, long>>)LastUsedCache).Remove(new(entry.Key, entry.Value));
            }
        }

        try
        {
            var timestamp = new DateTime(nowTicks, DateTimeKind.Utc);
            var rows = await _context.Apikeys
                .Where(key => key.Id == id && key.IsActive)
                .ExecuteUpdateAsync(setters =>
                    setters.SetProperty(key => key.LastUsedAt, timestamp));

            if (rows == 0)
                ((ICollection<KeyValuePair<int, long>>)LastUsedCache).Remove(new(id, nowTicks));

            return rows > 0;
        }
        catch (Exception exception)
        {
            // Permit a later request to retry if the database write failed.
            ((ICollection<KeyValuePair<int, long>>)LastUsedCache).Remove(new(id, nowTicks));
            _logger.LogWarning(exception,
                "Failed to update LastUsedAt for API key {ApiKeyId}", id);
            return false;
        }
    }
}