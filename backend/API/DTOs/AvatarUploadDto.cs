using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class AvatarUploadDto
{
    [Required]
    public IFormFile Image { get; set; } = null!;
}
