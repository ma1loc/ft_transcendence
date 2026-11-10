using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class CreateApiKeyDto
{
    [Required]
    [StringLength(50, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;
}