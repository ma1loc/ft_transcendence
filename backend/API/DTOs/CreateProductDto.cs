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

    [Range(typeof(decimal), Product.MinPriceText, Product.MaxPriceText,
        ParseLimitsInInvariantCulture = true)]
    public decimal Price { get; set; }

    [MaxLength(Product.MaxImages)]
    public List<IFormFile> Images { get; set; } = [];

    [Required]
    [MaxLength(Product.MaxTypeLength)]
    public string Type { get; set; } = string.Empty;

    [Required]
    [MaxLength(Product.MaxBrandLength)]
    public string Brand { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int QuantityInStock { get; set; }
}
