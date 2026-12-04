using System.Text.Json;
using Core.Entities;
using Core.Interfaces;
using Core.Models;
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

    public static async Task<int> StoreSeedImagesAsync(
        StoreContext context,
        IImageService imageService,
        string adminId
    )
    {
        var images = await context.Images
            .Where(image => image.StorageKey == null)
            .ToListAsync();

        if (images.Count == 0)
            return 0;

        var changedCount = 0;

        foreach (var image in images)
        {
            var path = Path.Combine(
                AppContext.BaseDirectory,
                "SeedData",
                "images",
                image.OriginalName
            );

            if (!File.Exists(path))
                continue;

            var file = new FileInfo(path);
            var upload = new ImageUpload(
                image.OriginalName,
                image.ContentType,
                file.Length,
                () => File.OpenRead(path)
            );
            var stored = await imageService.SaveAsync(
                upload,
                adminId
            );

            image.StorageKey = stored.StorageKey;
            image.Url = stored.Url;
            image.Size = stored.Size;
            image.UploadedByUserId = stored.UploadedByUserId;

            changedCount++;
        }

        if (changedCount > 0)
            await context.SaveChangesAsync();

        return changedCount;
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
