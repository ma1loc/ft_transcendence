
using Core.Entities;
using Core.Models;

namespace Core.Interfaces;

public interface IImageService
{
    Task<Image> SaveAsync(
        ImageUpload upload,
        string userId,
        CancellationToken cancellationToken = default);

    Task DeleteAsync(Image image);

    Task<Stream> OpenReadAsync(
        Image image,
        CancellationToken cancellationToken = default);
}
