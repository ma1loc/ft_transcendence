namespace API.DTOs;

public sealed record FollowedShopDto(
    string SellerId,
    string DisplayName,
    string? AvatarUrl);

public sealed record FollowerDto(
    string Id,
    string DisplayName,
    string? AvatarUrl);
