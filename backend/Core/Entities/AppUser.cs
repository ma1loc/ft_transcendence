using Microsoft.AspNetCore.Identity;

namespace Core.Entities;

public class AppUser : IdentityUser
{
    public string? FirstName { get; set; }

    public string? LastName { get; set; }

    public Address? Address { get; set; }

    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
