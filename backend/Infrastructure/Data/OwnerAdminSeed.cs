using Core.Entities;
using Microsoft.AspNetCore.Identity;

namespace Infrastructure.Data;

public static class OwnerAdminSeed
{
    public static async Task SeedAsync(
        UserManager<AppUser> userManager,
        string? email,
        string? passwordFile)
    {
        if ((await userManager.GetUsersInRoleAsync("Admin")).Count > 0)
            return;

        if (string.IsNullOrWhiteSpace(email))
        {
            throw new InvalidOperationException(
                "Owner admin email is missing. Set ADMIN_EMAIL before starting the API.");
        }

        if (string.IsNullOrWhiteSpace(passwordFile) || !File.Exists(passwordFile))
        {
            throw new InvalidOperationException(
                "Owner admin password file is missing. Set ADMIN_PASSWORD_FILE to a readable secret file.");
        }

        string password;
        try
        {
            password = (await File.ReadAllTextAsync(passwordFile)).Trim();
        }
        catch (Exception exception) when (exception is IOException or UnauthorizedAccessException)
        {
            throw new InvalidOperationException(
                "Owner admin password file could not be read. Check ADMIN_PASSWORD_FILE and file permissions.",
                exception);
        }

        if (string.IsNullOrWhiteSpace(password))
            throw new InvalidOperationException("Owner admin password file is empty.");

        var user = new AppUser
        {
            UserName = email.Trim(),
            Email = email.Trim(),
            EmailConfirmed = true
        };

        var createResult = await userManager.CreateAsync(user, password);
        if (!createResult.Succeeded)
        {
            throw new InvalidOperationException(
                "Failed to create owner admin account: " +
                string.Join(", ", createResult.Errors.Select(error => error.Description)));
        }

        var roleResult = await userManager.AddToRoleAsync(user, "Admin");
        if (!roleResult.Succeeded)
        {
            // Leave startup retryable if assigning the role fails.
            var rollbackResult = await userManager.DeleteAsync(user);
            var errors = roleResult.Errors.Select(error => error.Description);
            if (!rollbackResult.Succeeded)
                errors = errors.Concat(rollbackResult.Errors.Select(error => error.Description));

            throw new InvalidOperationException(
                "Failed to assign the owner admin role: " + string.Join(", ", errors));
        }
    }
}
