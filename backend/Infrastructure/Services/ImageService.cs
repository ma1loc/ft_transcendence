using System.ComponentModel.DataAnnotations;
using Core.Entities;
using Core.Interfaces;
using Core.Models;
using Core.Options;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.Services;

public sealed class ImageService(
    string storagePath,
    IOptions<ImageUploadOptions> options,
    ILogger<ImageService> logger) : IImageService
{
    private readonly long maxImageSize = options.Value.MaxImageSizeBytes;

    public async Task<Image> SaveAsync(ImageUpload upload, string userId,
        CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        if (upload.Length <= 0 || upload.Length > maxImageSize)
            throw new ValidationException($"Each image must be non-empty and no larger than {maxImageSize} bytes.");

        var originalName = Path.GetFileName(upload.OriginalName.Replace('\\', '/'));
        if (string.IsNullOrWhiteSpace(originalName) || originalName.Length > 255)
            throw new ValidationException("Image filenames must contain between 1 and 255 characters.");

        await using var source = upload.OpenReadStream();
        var header = new byte[12];
        var headerLength = await source.ReadAtLeastAsync(header, header.Length, false, cancellationToken);
        var format = DetectFormat(header.AsSpan(0, headerLength));
        if (!string.Equals(upload.ContentType, format.ContentType, StringComparison.OrdinalIgnoreCase))
            throw new ValidationException("Image contents do not match the supplied content type.");

        Directory.CreateDirectory(storagePath);
        var storageKey = $"{Guid.NewGuid():N}{format.Extension}";
        var created = false;
        try
        {
            await using var destination = new FileStream(Path.Combine(storagePath, storageKey),
                FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true);
            created = true;
            await destination.WriteAsync(header.AsMemory(0, headerLength), cancellationToken);
            long size = headerLength;
            var buffer = new byte[81920];
            int read;
            while ((read = await source.ReadAsync(buffer, cancellationToken)) > 0)
            {
                size += read;
                if (size > maxImageSize)
                    throw new ValidationException($"Each image must be no larger than {maxImageSize} bytes.");
                await destination.WriteAsync(buffer.AsMemory(0, read), cancellationToken);
            }
            if (size != upload.Length)
                throw new ValidationException("The uploaded image size is invalid.");

            return new Image
            {
                OriginalName = originalName, StorageKey = storageKey,
                Url = $"/api/images/{storageKey}", ContentType = format.ContentType,
                UploadedByUserId = userId, Size = size
            };
        }
        catch
        {
            if (created)
                DeleteFile(storageKey);
            throw;
        }
    }

    public Task DeleteAsync(Image image)
    {
        if (image.StorageKey is { } key)
        {
            if (key != Path.GetFileName(key) || key.Contains('\\') ||
                !Guid.TryParseExact(Path.GetFileNameWithoutExtension(key), "N", out _) ||
                Path.GetExtension(key) is not (".jpg" or ".png" or ".gif" or ".webp"))
            {
                logger.LogWarning("Refusing to delete invalid image storage key {StorageKey}", key);
                return Task.CompletedTask;
            }
            DeleteFile(key);
        }
        return Task.CompletedTask;
    }

    private void DeleteFile(string storageKey)
    {
        try
        {
            File.Delete(Path.Combine(storagePath, storageKey));
        }
        catch (Exception exception) when (exception is IOException or UnauthorizedAccessException)
        {
            logger.LogWarning(exception, "Could not remove image file {StorageKey}", storageKey);
        }
    }

    private static (string Extension, string ContentType) DetectFormat(ReadOnlySpan<byte> header)
    {
        if (header.StartsWith(new byte[] { 0xFF, 0xD8, 0xFF }))
            return (".jpg", "image/jpeg");
        if (header.StartsWith(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }))
            return (".png", "image/png");
        if (header.StartsWith("GIF87a"u8) || header.StartsWith("GIF89a"u8))
            return (".gif", "image/gif");
        if (header.Length >= 12 && header[..4].SequenceEqual("RIFF"u8) && header[8..12].SequenceEqual("WEBP"u8))
            return (".webp", "image/webp");
        throw new ValidationException("Only JPEG, PNG, GIF and WebP images are supported.");
    }


    public Task<Stream> OpenReadAsync(
        Image image,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (string.IsNullOrWhiteSpace(image.StorageKey))
        {
            throw new InvalidOperationException(
                $"Image '{image.OriginalName}' is not a managed uploaded file. " +
                "It cannot be included in the ZIP export.");
        }

        var key = image.StorageKey;

        if (key != Path.GetFileName(key) ||
            key.Contains('\\') ||
            !Guid.TryParseExact(
                Path.GetFileNameWithoutExtension(key), "N", out _) ||
            Path.GetExtension(key) is not (".jpg" or ".png" or ".gif" or ".webp"))
        {
            throw new InvalidOperationException("Invalid image storage key.");
        }

        var path = Path.Combine(storagePath, key);

        if (!File.Exists(path))
        {
            throw new FileNotFoundException(
                $"The stored image '{key}' does not exist.");
        }

        Stream stream = new FileStream(
            path,
            FileMode.Open,
            FileAccess.Read,
            FileShare.Read,
            81920,
            useAsync: true);

        return Task.FromResult(stream);
    }

}
