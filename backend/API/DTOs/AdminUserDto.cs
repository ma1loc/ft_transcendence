namespace API.DTOs;

public sealed record AdminUserDto(
    string Id,
    string? FirstName,
    string? LastName,
    string? Email,
    string Role,
    string? AvatarUrl
);