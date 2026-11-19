namespace Core.Models;

public record ProductInput(
    string Name,
    string Description,
    decimal Price,
    string Type,
    string Brand,
    int QuantityInStock,
    IReadOnlyList<ImageUpload> Images,
    IReadOnlyList<int> RemoveImageIds,
    IReadOnlyList<int> ImageOrder);
