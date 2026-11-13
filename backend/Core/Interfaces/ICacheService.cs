namespace Core.Interfaces;

public interface ICacheService
{
    Task<T?> GetAsync<T>(string key);
    Task SetAsync<T>(string key, T value, TimeSpan expiration);
    Task<long> IncrementAsync(string key);
    Task<bool> DeleteAsync(string key);
}