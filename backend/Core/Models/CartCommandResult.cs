using Core.Entities;

namespace Core.Models;

public sealed record CartCommandResult(
    CartCommandStatus Status,
    ShoppingCart? Cart = null,
    string? Error = null);
