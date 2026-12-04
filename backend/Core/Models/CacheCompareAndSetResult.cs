namespace Core.Models;

public enum CacheCompareAndSetStatus
{
    Saved,
    Conflict,
    Unavailable
}

public sealed record CacheCompareAndSetResult<T>(
    CacheCompareAndSetStatus Status,
    T? CurrentValue = default);
