using System.ComponentModel.DataAnnotations;
namespace API.DTOs;

public class CreateApiKeyDto
{
    [Required] public string Name { get; set; } = ""; 
}