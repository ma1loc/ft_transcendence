using Microsoft.AspNetCore.Identity;

namespace Core.Entities;

public class AppUser : IdentityUser
{
    public string? FirstName { get; set; }

    public string? LastName { get; set; }

    public Address? Address { get; set; }
<<<<<<< HEAD

    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
=======
    public ICollection<ApiKey> ApiKeys { get; set; }
        = new List<ApiKey>();
>>>>>>> origin
}
