namespace API.DTOs;

/// <summary>
/// Publicly visible seller information. Never expose account email, address, or API keys.
/// </summary>
public sealed record PublicSellerDto(
    string Id,
    string DisplayName,
    int ProductCount,
    int FollowerCount,
    bool IsFollowing,
    string? AvatarUrl
);
