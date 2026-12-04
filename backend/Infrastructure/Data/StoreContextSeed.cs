using System.Text.Json;
using Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;


public static class StoreContextSeed
{
    public static async Task SeedAsync(StoreContext context)
    {
        await SeedIfEmptyAsync(
            context.Products,
            "products.json"
        );

        await SeedIfEmptyAsync(
            context.DeliveryMethods,
            "delivery.json"
        );

        await context.SaveChangesAsync();
    }

    public static async Task<int> SetSeedProductsOwnerAsync(
        StoreContext context,
        string adminId
    )
    {
        var products = await context.Products
            .Where(product => product.OwnerId == null)
            .ToListAsync();

        if (products.Count == 0)
            return 0;

        foreach (var product in products)
        {
            product.OwnerId = adminId;
        }

        await context.SaveChangesAsync();

        return products.Count;
    }

    private static async Task SeedIfEmptyAsync<T>(
        DbSet<T> dbSet,
        string fileName
    ) where T : class
    {
        if (await dbSet.AnyAsync())
            return;

        var path = Path.Combine(
            AppContext.BaseDirectory,
            "SeedData",
            fileName
        );

        var json = await File.ReadAllTextAsync(path);

        var entities = JsonSerializer.Deserialize<List<T>>(json);

        if (entities is null || entities.Count == 0)
            return;

        dbSet.AddRange(entities);
    }
}
