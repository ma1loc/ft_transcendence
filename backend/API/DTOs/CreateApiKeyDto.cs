using System.ComponentModel.DataAnnotations;

public class CreateApiKeyDto
{
    [Required] public string Name { get; set; } = ""; 
}