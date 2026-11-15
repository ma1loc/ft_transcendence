using System.Text.Json.Serialization;

namespace Core.Entities;

public class Product : BaseEntity
{
    public const int MaxImages = 5;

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
