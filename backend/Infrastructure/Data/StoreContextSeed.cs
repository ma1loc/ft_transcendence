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
