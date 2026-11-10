using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class CreateApiKeyDto
{
    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = ""; 
}
