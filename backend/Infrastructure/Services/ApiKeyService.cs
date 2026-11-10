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
    private static readonly ConcurrentDictionary<int, DateTime> LastUsedCache = new();
    private static readonly TimeSpan ThrottleWindow = TimeSpan.FromMinutes(5);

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
        var hash = SHA256.HashData(bytes);
        string hashedStr = Convert.ToBase64String(hash);
        return hashedStr;
    }

    public async Task<ApiKey?> ValidateApiKeyAsync(string key)
    {
        var HashKey = HashApiKey(key);
        ApiKey? client = await _context.Apikeys.FirstOrDefaultAsync(client => client.KeyHash == HashKey 
                                                                && client.IsActive);
        return client;
    }

    public async Task<bool> UpdateLastUsedAsync(int id)
    {
        var now = DateTime.UtcNow;

        if (LastUsedCache.TryGetValue(id, out var lastRecorded) && (now - lastRecorded) < ThrottleWindow)
        {
            return false;
        }

        LastUsedCache[id] = now;

        try
        {
            var rows = await _context.Apikeys
                .Where(k => k.Id == id)
                .ExecuteUpdateAsync(s => s.SetProperty(k => k.LastUsedAt, now));

            return rows > 0;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to update LastUsedAt for API key {ApiKeyId}", id);
            return false;
        }
    }
}
