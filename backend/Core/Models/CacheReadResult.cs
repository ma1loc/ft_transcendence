namespace Core.Models;

public enum CacheReadStatus
{
    Found,
    Missing,
    Unavailable
}

public sealed record CacheReadResult<T>(
    CacheReadStatus Status,
    T? Value = default);
