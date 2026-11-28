using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class ProductImportFileDto
{
    [Required]
    public IFormFile File { get; set; } = null!;
}
