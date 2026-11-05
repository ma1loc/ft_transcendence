using Core.Entities;
using Core.Interfaces;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Infrastructure.Data;
namespace Infrastructure.Services;

public class ApiKeyService : IApiKeyService
{
    private readonly StoreContext _context;
    public ApiKeyService(StoreContext context)
    {
        _context = context;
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

    public async Task<bool> RevokeApiKeyAsync(string key)
    {
        var hashKey = HashApiKey(key);
    
        var apiKey = await _context.Apikeys
            .FirstOrDefaultAsync(k => k.KeyHash == hashKey && k.IsActive);
    
        if (apiKey == null)
            return false;
    
        apiKey.IsActive = false;
    
        await _context.SaveChangesAsync();
    
        return true;
    }
  public async Task<bool> UpdateLastUsedAsync(int id)
    {
        ApiKey? apiKey = await _context.Apikeys
            .FirstOrDefaultAsync(k => k.Id == id);
    
        if (apiKey == null)
            return false;
    
        apiKey.LastUsedAt = DateTime.UtcNow;
    
        int rows = await _context.SaveChangesAsync();
    
        Console.WriteLine($"Rows affected: {rows}");
        Console.WriteLine($"Last used: {apiKey.LastUsedAt}");
    
        return rows > 0;
    }
}