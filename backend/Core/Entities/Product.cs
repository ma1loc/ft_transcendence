using System.Globalization;
using System.Text.Json.Serialization;

namespace Core.Entities;

public class Product : BaseEntity
{
    public const int MaxImages = 5;
    public const int MaxTypeLength = 50;
    public const int MaxBrandLength = 50;
    public const string MinPriceText = "0.01";
    public const string MaxPriceText = "999999.99";

    public static readonly decimal MinPrice = decimal.Parse(MinPriceText, CultureInfo.InvariantCulture);
    public static readonly decimal MaxPrice = decimal.Parse(MaxPriceText, CultureInfo.InvariantCulture);

    public required string Name { get; set; }
    public decimal Price { get; set; }
    public required string Description { get; set; }
    public List<Image> Images { get; set; } = [];
    public required string Type { get; set; }
    public required string Brand { get; set; }
    public int QuantityInStock { get; set; }

    // Null only for legacy/seeded products created before ownership was introduced.
    public string? OwnerId { get; set; }
    [JsonIgnore]
    public AppUser? Owner { get; set; }
}
