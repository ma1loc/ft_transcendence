using System.ComponentModel.DataAnnotations;
using Core.Entities;

namespace API.DTOs;

public class CreateProductDto
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(500)]
    public string Description { get; set; } = string.Empty;

    [Range(0.01, double.MaxValue)]
    public decimal Price { get; set; }

    [MaxLength(Product.MaxImages)]
    public List<IFormFile> Images { get; set; } = [];

    [Required]
    [MaxLength(50)]
    public string Type { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Brand { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int QuantityInStock { get; set; }
}
