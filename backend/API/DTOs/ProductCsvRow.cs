namespace API.DTOs;

public class ProductCsvRow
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

    // position 0 = Image1, position 4 = Image5
    public void SetImagePath(int position, string path)
    {
        switch (position)
        {
            case 0:
                Image1 = path;
                break;
            case 1:
                Image2 = path;
                break;
            case 2:
                Image3 = path;
                break;
            case 3:
                Image4 = path;
                break;
            case 4:
                Image5 = path;
                break;
            default:
                throw new ArgumentOutOfRangeException(
                    nameof(position),
                    position,
                    "Image position must be between 0 and 4.");
        }
    }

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

    public ProductJsonRow ToJsonRow() => new()
    {
        Name = Name,
        Description = Description,
        Price = Price,
        Type = Type,
        Brand = Brand,
        QuantityInStock = QuantityInStock,
        Images = [.. GetImagePaths()]
    };
}
