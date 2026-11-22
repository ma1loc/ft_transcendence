using Microsoft.AspNetCore.Identity;

namespace Core.Entities;

public class AppUser : IdentityUser
{
    public string? FirstName { get; set; }

    public string? LastName { get; set; }

    // Retain historical relations while preventing a deleted account from signing in.
    public bool IsDeleted { get; set; }

    public Address? Address { get; set; }

    public int? AvatarImageId { get; set; }
    public Image? Avatar { get; set; }

    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<ApiKey> ApiKeys { get; set; }
        = new List<ApiKey>();
}
