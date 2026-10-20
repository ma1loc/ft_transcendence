using System.Text.Json;
using Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

public static class StoreContextSeed
{
    public static async Task SeedAsync(StoreContext context)
    {
        // Avoid inserting duplicate seed data.
        if (await context.Products.AnyAsync())
            return;

        var path = Path.Combine(
            AppContext.BaseDirectory,
            "SeedData",
            "products.json"
        );

        var productsData = await File.ReadAllTextAsync(path);

        var products = JsonSerializer.Deserialize<List<Product>>(
            productsData
        );

        if (products == null || products.Count == 0)
            return;

        context.Products.AddRange(products);

        await context.SaveChangesAsync();
    }
}