using System.Security.Authentication;
using Core.Entities;
using Core.Exceptions;
using Core.Interfaces;
using Core.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace API.Services;

public class AvatarService(
    UserManager<AppUser> userManager,
    IGenericRepository<Image> imageRepository,
    IImageService imageService) : IAvatarService
{
    public async Task<Image> UpdateAsync(string? userId, ImageUpload upload,
        CancellationToken cancellationToken = default)
    {
        var user = await FindUserAsync(userId, cancellationToken);
        var previous = user.Avatar;
        EnsureOwnedAvatar(previous, user.Id);

        var image = await imageService.SaveAsync(upload, user.Id, cancellationToken);
        try
        {
            imageRepository.Add(image);
            if (previous != null)
                imageRepository.Remove(previous);

            user.Avatar = image;
            // Detect overlapping changes instead of replacing a newer avatar silently.
            user.ConcurrencyStamp = Guid.NewGuid().ToString();

            // Identity and this repository share the scoped StoreContext. Persist the
            // tracked user reference and both image changes in one SaveChanges call.
            if (!await imageRepository.SaveAllAsync())
                throw new InvalidOperationException("Could not save the avatar.");
        }
        catch
        {
            await imageService.DeleteAsync(image);
            throw;
        }

        if (previous != null)
            await imageService.DeleteAsync(previous);

        return image;
    }

    public async Task RemoveAsync(string? userId, CancellationToken cancellationToken = default)
    {
        var user = await FindUserAsync(userId, cancellationToken);
        var previous = user.Avatar;
        if (previous == null)
            return;

        EnsureOwnedAvatar(previous, user.Id);
        user.Avatar = null;
        user.AvatarImageId = null;
        user.ConcurrencyStamp = Guid.NewGuid().ToString();
        imageRepository.Remove(previous);

        if (!await imageRepository.SaveAllAsync())
            throw new InvalidOperationException("Could not remove the avatar.");

        await imageService.DeleteAsync(previous);
    }

    private async Task<AppUser> FindUserAsync(string? userId, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new AuthenticationException("An authenticated user ID is required.");

        return await userManager.Users.Include(user => user.Avatar)
            .FirstOrDefaultAsync(user => user.Id == userId, cancellationToken)
            ?? throw new AuthenticationException("The authenticated user no longer exists.");
    }

    private static void EnsureOwnedAvatar(Image? image, string userId)
    {
        if (image != null && (image.UploadedByUserId != userId || image.ProductId != null))
            throw new ForbiddenException("Only the user's own avatar image can be changed.");
    }
}
