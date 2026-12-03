using System.ComponentModel.DataAnnotations;
using Core.Entities;

namespace API.DTOs;

public class UpdateProfileDto
{
    [Required]
    [MaxLength(AppUser.MaxNameLength)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(AppUser.MaxNameLength)]
    public string LastName { get; set; } = string.Empty;
}
