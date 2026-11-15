namespace Core.Entities;

public class Notification : BaseEntity
{
    public string Message { get; set; } = "";

    public bool IsRead { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public string UserId { get; set; } = "";

    public AppUser User { get; set; } = null!;
}