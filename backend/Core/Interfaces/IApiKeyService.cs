using Core.Entities;

namespace Core.Interfaces;

public interface IApiKeyService
{
    string GenerateApiKey();
    string HashApiKey(string key);
    Task<ApiKey?> ValidateApiKeyAsync(string key);
    Task<bool> RevokeApiKeyAsync(string key);
    Task<bool> UpdateLastUsedAsync(int id);
}