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

    Task<Dictionary<string, string>?> HashGetAllAsync(string key);
    Task<string?> HashGetAsync(string key, string field);
    Task<bool> HashSetAsync(string key, string field, string value, TimeSpan expiration);
    Task<long?> HashIncrementAsync(string key, string field, long value, TimeSpan expiration);
    Task<bool> HashDeleteAsync(string key, string field);
}
