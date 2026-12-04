using Core.Models;

namespace Core.Interfaces;

public interface ICacheService
{
    Task<T?> GetAsync<T>(string key);
    Task<CacheReadResult<T>> TryGetAsync<T>(string key);
    Task SetAsync<T>(string key, T value, TimeSpan expiration);
    Task<CacheCompareAndSetResult<T>> CompareAndSetByRevisionAsync<T>(
        string key,
        string? expectedRevision,
        T value,
        TimeSpan expiration);
    Task<long> IncrementAsync(string key);
    Task<bool> DeleteAsync(string key);
}
