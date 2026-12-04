using System.ComponentModel.DataAnnotations;
using Core.Entities;

namespace API.DTOs;

public class RegisterDto
{
    [Required, MaxLength(AppUser.MaxNameLength)]
    public string FirstName { get; set; } = string.Empty;

    [Required, MaxLength(AppUser.MaxNameLength)]
    public string LastName { get; set; } = string.Empty;

    [Required, EmailAddress, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(64)]
    public string Password { get; set; } = string.Empty;
}
