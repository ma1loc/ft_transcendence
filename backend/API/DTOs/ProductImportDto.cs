namespace API.DTOs;

public class ProductImportDto
{
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public string Type { get; set; } = string.Empty;

    public string Brand { get; set; } = string.Empty;

    public int QuantityInStock { get; set; }

    public string Image1 { get; set; } = string.Empty;

    public string Image2 { get; set; } = string.Empty;

    public string Image3 { get; set; } = string.Empty;

    public string Image4 { get; set; } = string.Empty;

    public string Image5 { get; set; } = string.Empty;

    public IReadOnlyList<string> GetImagePaths()
    {
        return new[]
        {
            Image1,
            Image2,
            Image3,
            Image4,
            Image5
        }
        .Where(path => !string.IsNullOrWhiteSpace(path))
        .ToList();
    }
}
