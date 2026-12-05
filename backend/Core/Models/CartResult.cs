using Core.Entities;

namespace Core.Models;

public enum CartStatus
{
    Ok,
    BadRequest,
    CartFull,
    Unavailable
}

public sealed record CartResult(
    CartStatus Status,
    ShoppingCart? Cart = null,
    string? Error = null);
