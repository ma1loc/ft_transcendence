namespace Core.Entities;

public class ApiKey : BaseEntity
{
    public string Name { get; set; } = "";
    public string UserId { get; set; } = "";
    public AppUser User { get; set; } = null!;
    public string KeyHash { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public string KeyPrefix { get; set; } = "";
    public string KeySuffix { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastUsedAt { get; set; } = null;
}