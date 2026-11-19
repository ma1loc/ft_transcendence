using Core.Entities;
using Core.Models;

namespace API.Services;

public interface IAvatarService
{
    Task<Image> UpdateAsync(string? userId, ImageUpload upload,
        CancellationToken cancellationToken = default);

    Task RemoveAsync(string? userId, CancellationToken cancellationToken = default);
}
