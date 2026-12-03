using System.Globalization;
using System.IO.Compression;
using System.Security.Authentication;
using System.Text.Json;
using System.Text.RegularExpressions;
using API.DTOs;
using API.Extensions;
using Core.Entities;
using Core.Enums;
using Core.Interfaces;
using Core.Models;
using Core.Specifications;
using CsvHelper;
using CsvHelper.Configuration;
using Microsoft.Extensions.Options;
using ValidationException = System.ComponentModel.DataAnnotations.ValidationException;

namespace API.Services;

public class ProductImportExportService(
    IGenericRepository<Product> productRepository,
    IImageService imageService,
    ICacheService cache,
    INotificationService notification,
    IOptions<Core.Options.ImageUploadOptions> imageOptions)
    : IProductImportExportService
{
    private const int MaxProducts = 500;

    private const long MaxArchiveSize = 100 * 1024 * 1024;

    private const long MaxExpandedSize = 150 * 1024 * 1024;

    private const long MaxCsvSize = 2 * 1024 * 1024;

    private static readonly Regex ImagePathPattern = new(
        @"^images/[A-Za-z0-9_-]{1,100}\.(jpg|png|gif|webp)$",
        RegexOptions.Compiled | RegexOptions.IgnoreCase);

    // --------------------------------------------------
    // EXPORT
    // --------------------------------------------------

    public async Task<MemoryStream> ExportAsync(
        string userId,
        string format,
        CancellationToken cancellationToken = default)
    {
        RequireUser(userId);

        var normalizedFormat = format?.Trim().ToLowerInvariant();

        if (normalizedFormat is not ("csv" or "json"))
        {
            throw new ValidationException(
                "Invalid export format. Supported formats are 'csv' and 'json'.");
        }

        // No paging: export every product belonging to this user.
        var specification = new BaseSpecification<Product>(
            product => product.OwnerId == userId);

        var products = await productRepository.ListAsync(specification);

        var result = new MemoryStream();

        using (var archive = new ZipArchive(
            result,
            ZipArchiveMode.Create,
            leaveOpen: true))
        {
            var csvRows = new List<ProductCsvRow>();

            for (var productIndex = 0;
                productIndex < products.Count;
                productIndex++)
            {
                cancellationToken.ThrowIfCancellationRequested();

                var product = products[productIndex];

                var orderedImages = product.Images
                    .OrderBy(image => image.SortOrder)
                    .ThenBy(image => image.Id)
                    .ToList();

                if (orderedImages.Count is < 1 or > Product.MaxImages)
                {
                    throw new ValidationException(
                        $"Product '{product.Name}' must have between " +
                        $"1 and {Product.MaxImages} images to export.");
                }

                var rowNumber = productIndex + 1;

                var row = new ProductCsvRow
                {
                    Name = product.Name,
                    Description = product.Description,
                    Price = product.Price,
                    Type = product.Type,
                    Brand = product.Brand,
                    QuantityInStock = product.QuantityInStock
                };

                for (var imageIndex = 0;
                     imageIndex < orderedImages.Count;
                     imageIndex++)
                {
                    var image = orderedImages[imageIndex];

                    var extension = Path.GetExtension(image.StorageKey);

                    if (string.IsNullOrWhiteSpace(extension))
                    {
                        throw new ValidationException(
                            $"Image '{image.OriginalName}' has no valid extension.");
                    }

                    var archivePath =
                        $"images/{rowNumber}-{imageIndex + 1}{extension}";

                    Stream source;
                    try
                    {
                        source = await imageService.OpenReadAsync(
                            image,
                            cancellationToken);
                    }
                    catch (FileNotFoundException)
                    {
                        throw new ValidationException(
                            $"A photo of product '{product.Name}' is missing on the server.");
                    }

                    await using (source)
                    {
                        var imageEntry = archive.CreateEntry(
                            archivePath,
                            CompressionLevel.Fastest);

                        await using var destination = imageEntry.Open();

                        await source.CopyToAsync(
                            destination,
                            cancellationToken);
                    }

                    row.SetImagePath(imageIndex, archivePath);
                }

                csvRows.Add(row);
            }

            await WriteManifestAsync(
                archive,
                normalizedFormat,
                csvRows,
                cancellationToken);
        }

        result.Position = 0;

        return result;
    }

    private static async Task WriteManifestAsync(
        ZipArchive archive,
        string format,
        List<ProductCsvRow> csvRows,
        CancellationToken cancellationToken)
    {
        if (format == "json")
        {
            var jsonRows = csvRows.Select(row => row.ToJsonRow()).ToList();

            var jsonEntry = archive.CreateEntry(
                "products.json",
                CompressionLevel.Fastest);

            await using var jsonStream = jsonEntry.Open();
            await JsonSerializer.SerializeAsync(
                jsonStream,
                jsonRows,
                JsonSerializerOptions.Web,
                cancellationToken);
            return;
        }

        var csvEntry = archive.CreateEntry(
            "products.csv",
            CompressionLevel.Fastest);

        await using var csvStream = csvEntry.Open();
        await using var writer = new StreamWriter(
            csvStream,
            leaveOpen: true);
        using var csv = new CsvWriter(
            writer,
            new CsvConfiguration(CultureInfo.InvariantCulture));

        csv.WriteRecords(csvRows);
        await writer.FlushAsync(cancellationToken);
    }

    // --------------------------------------------------
    // IMPORT
    // --------------------------------------------------

    public async Task<int> ImportAsync(
        Stream zipStream,
        string userId,
        CancellationToken cancellationToken = default)
    {
        RequireUser(userId);

        if (!zipStream.CanRead)
        {
            throw new ValidationException("The ZIP file cannot be read.");
        }

        if (zipStream.CanSeek && zipStream.Length > MaxArchiveSize)
        {
            throw new ValidationException("The ZIP file is too large.");
        }

        var savedImages = new List<Image>();
        var databaseSaved = false;

        try
        {
            // using here means automatically disposing the archive when done, but leaving the zipStream open for further use.
            using var archive = new ZipArchive(
                zipStream,
                ZipArchiveMode.Read,
                leaveOpen: true);

            ValidateArchive(archive);

            var rows = await ReadManifestRowsAsync(archive, cancellationToken);

            if (rows.Count == 0)
            {
                throw new ValidationException(
                    "The import file does not contain any products.");
            }

            if (rows.Count > MaxProducts)
            {
                throw new ValidationException(
                    $"You can import a maximum of {MaxProducts} products at once.");
            }

            var referencedPaths = new HashSet<string>(
                StringComparer.OrdinalIgnoreCase);

            var products = new List<Product>();

            for (var index = 0; index < rows.Count; index++)
            {
                cancellationToken.ThrowIfCancellationRequested();

                var row = rows[index]
                    ?? throw new ValidationException(
                        $"Product row {index + 1} is invalid.");

                ValidateProduct(row);

                var imagePaths = row.Images ?? [];

                if (imagePaths.Count is < 1 or > Product.MaxImages)
                {
                    throw new ValidationException(
                        $"Product row {index + 1} must contain between " +
                        $"1 and {Product.MaxImages} images.");
                }

                var product = new Product
                {
                    Name = row.Name.Trim(),
                    Description = row.Description.Trim(),
                    Price = row.Price,
                    Type = row.Type.Trim(),
                    Brand = row.Brand.Trim(),
                    QuantityInStock = row.QuantityInStock,
                    OwnerId = userId
                };

                for (var imageIndex = 0;
                     imageIndex < imagePaths.Count;
                     imageIndex++)
                {
                    var imagePath = imagePaths[imageIndex];

                    if (string.IsNullOrWhiteSpace(imagePath) ||
                        !ImagePathPattern.IsMatch(imagePath))
                    {
                        throw new ValidationException(
                            $"Invalid image path: {imagePath}");
                    }

                    if (!referencedPaths.Add(imagePath))
                    {
                        throw new ValidationException(
                            $"The image '{imagePath}' is referenced more than once.");
                    }

                    var imageEntry = archive.GetEntry(imagePath)
                        ?? throw new ValidationException(
                            $"The image '{imagePath}' is missing from the ZIP file.");

                    if (imageEntry.Length <= 0 ||
                        imageEntry.Length > imageOptions.Value.MaxImageSizeBytes)
                    {
                        throw new ValidationException(
                            $"Image '{imagePath}' has an invalid size.");
                    }

                    var contentType = GetContentType(imagePath);

                    var upload = new ImageUpload(
                        Path.GetFileName(imagePath),
                        contentType,
                        imageEntry.Length,
                        () => imageEntry.Open());

                    var image = await imageService.SaveAsync(
                        upload,
                        userId,
                        cancellationToken);

                    image.SortOrder = imageIndex;

                    savedImages.Add(image);
                    product.Images.Add(image);
                }

                products.Add(product);
            }

            // Reject files that are not referenced by the manifest.
            var archiveImagePaths = archive.Entries
                .Where(entry =>
                    !IsIgnoredArchiveEntry(entry.FullName) &&
                    entry.FullName.StartsWith(
                        "images/",
                        StringComparison.OrdinalIgnoreCase))
                .Select(entry => entry.FullName)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            if (!archiveImagePaths.SetEquals(referencedPaths))
            {
                throw new ValidationException(
                    "The ZIP contains missing or unused image files.");
            }

            // Add all products, then persist them in one SaveChanges call.
            foreach (var product in products)
            {
                productRepository.Add(product);
            }

            var saved = await productRepository.SaveAllAsync();

            if (!saved)
            {
                throw new InvalidOperationException(
                    "The products could not be saved to the database.");
            }

            databaseSaved = true;

            // Invalidate cached product lists and details.
            await cache.ClearProductCacheAsync();

            // Notify the owner about each imported product.
            foreach (var product in products)
            {
                await notification.CreateNotificationAsync(
                    userId,
                    NotificationType.ProductCreated,
                    product.Id,
                    product.Name);
            }

            return products.Count;
        }
        catch
        {
            if (!databaseSaved)
            {
                foreach (var image in savedImages)
                {
                    await imageService.DeleteAsync(image);
                }
            }

            throw;
        }
    }

    private static async Task<List<ProductJsonRow>> ReadManifestRowsAsync(
        ZipArchive archive,
        CancellationToken cancellationToken)
    {
        var csvEntry = archive.GetEntry("products.csv");
        var jsonEntry = archive.GetEntry("products.json");

        if (csvEntry != null && jsonEntry != null)
        {
            throw new ValidationException(
                "The ZIP file cannot contain both products.csv and products.json.");
        }

        if (csvEntry == null && jsonEntry == null)
        {
            throw new ValidationException(
                "The ZIP file must contain products.csv or products.json.");
        }

        if (jsonEntry != null)
        {
            if (jsonEntry.Length > MaxCsvSize)
            {
                throw new ValidationException(
                    "The products.json file is too large.");
            }

            try
            {
                await using var jsonStream = jsonEntry.Open();
                return await JsonSerializer.DeserializeAsync<List<ProductJsonRow>>(
                    jsonStream,
                    JsonSerializerOptions.Web,
                    cancellationToken) ?? [];
            }
            catch (JsonException)
            {
                throw new ValidationException(
                    "The JSON file contains invalid data.");
            }
        }

        if (csvEntry!.Length > MaxCsvSize)
        {
            throw new ValidationException(
                "The products.csv file is too large.");
        }

        await using var csvStream = csvEntry.Open();
        using var reader = new StreamReader(csvStream);
        using var csv = new CsvReader(
            reader,
            new CsvConfiguration(CultureInfo.InvariantCulture)
            {
                HeaderValidated = null,
                MissingFieldFound = null,
                BadDataFound = _ =>
                    throw new ValidationException(
                        "The CSV file contains invalid data.")
            });

        return csv.GetRecords<ProductCsvRow>()
            .Select(row => row.ToJsonRow())
            .ToList();
    }

    // --------------------------------------------------
    // VALIDATION
    // --------------------------------------------------

    private static void RequireUser(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new AuthenticationException(
                "An authenticated user ID is required.");
        }
    }

    private static void ValidateProduct(ProductJsonRow product)
    {
        if (string.IsNullOrWhiteSpace(product.Name) ||
            product.Name.Length > 100)
        {
            throw new ValidationException(
                "Product name must contain between 1 and 100 characters.");
        }

        if (string.IsNullOrWhiteSpace(product.Description) ||
            product.Description.Length > 500)
        {
            throw new ValidationException(
                "Product description must contain between 1 and 500 characters.");
        }

        if (string.IsNullOrWhiteSpace(product.Type) ||
            product.Type.Length > Product.MaxTypeLength)
        {
            throw new ValidationException(
                $"Product type must contain between 1 and {Product.MaxTypeLength} characters.");
        }

        if (string.IsNullOrWhiteSpace(product.Brand) ||
            product.Brand.Length > Product.MaxBrandLength)
        {
            throw new ValidationException(
                $"Product brand must contain between 1 and {Product.MaxBrandLength} characters.");
        }

        if (product.Price < Product.MinPrice ||
            product.Price > Product.MaxPrice)
        {
            throw new ValidationException(
                "Product price is invalid.");
        }

        if (product.QuantityInStock < 1)
        {
            throw new ValidationException(
                "Product stock must be at least 1.");
        }
    }

    private static string GetContentType(string imagePath)
    {
        return Path.GetExtension(imagePath).ToLowerInvariant() switch
        {
            ".jpg" => "image/jpeg",
            ".png" => "image/png",
            ".gif" => "image/gif",
            ".webp" => "image/webp",
            _ => throw new ValidationException(
                "Unsupported image file extension.")
        };
    }

    private static bool IsIgnoredArchiveEntry(string fullName) =>
        fullName.EndsWith('/') ||
        fullName.StartsWith("__MACOSX/", StringComparison.OrdinalIgnoreCase);

    private static void ValidateArchive(ZipArchive archive)
    {
        if (archive.Entries.Count > MaxProducts * (Product.MaxImages + 1))
        {
            throw new ValidationException(
                "The ZIP archive contains too many files.");
        }

        long expandedSize = 0;

        var names = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase);

        foreach (var entry in archive.Entries)
        {
            if (IsIgnoredArchiveEntry(entry.FullName))
            {
                continue;
            }

            if (!names.Add(entry.FullName))
            {
                throw new ValidationException(
                    $"Duplicate ZIP entry: {entry.FullName}");
            }

            expandedSize += entry.Length;

            if (expandedSize > MaxExpandedSize)
            {
                throw new ValidationException(
                    "The uncompressed ZIP contents are too large.");
            }

            if (entry.FullName is "products.csv" or "products.json")
            {
                continue;
            }

            if (!ImagePathPattern.IsMatch(entry.FullName))
            {
                throw new ValidationException(
                    $"Unexpected or invalid ZIP entry: {entry.FullName}");
            }
        }
    }
}
