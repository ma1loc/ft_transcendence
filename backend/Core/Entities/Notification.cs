using Core.Enums;
namespace Core.Entities;

public class Notification : BaseEntity
{
    public NotificationType Type {get; set;}

    public bool IsRead { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public string UserId { get; set; } = "";

    public AppUser User { get; set; } = null!;
    public int? ReferenceId { get; set; }

    public string? ReferenceName { get; set; }
}