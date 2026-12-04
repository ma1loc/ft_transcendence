using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class CreateApiKeyDto
{
    [Required]
    [StringLength(40, MinimumLength = 2)]
    [RegularExpression(@"^[a-zA-Z0-9_]+$", ErrorMessage = "Name can only contain letters, digits, and underscores.")]
    public string Name { get; set; } = string.Empty;
}