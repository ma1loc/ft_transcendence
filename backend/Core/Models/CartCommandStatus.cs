namespace Core.Models;

public enum CartCommandStatus
{
    Ok,
    BadRequest,
    Conflict,
    Unavailable,
    CartFull
}
