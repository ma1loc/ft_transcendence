using Core.Entities;
using Microsoft.AspNetCore.Identity;

namespace API.Services;

public static class AdminAccountSeeder
{
    public static async Task SeedAsync(
        IServiceProvider services,
        IConfiguration configuration,
        ILogger logger)
    {
        var users = services.GetRequiredService<UserManager<AppUser>>();
        var roles = services.GetRequiredService<RoleManager<IdentityRole>>();

        // Only bootstrap if there is no active administrator.
        var admins = await users.GetUsersInRoleAsync("Admin");
        if (admins.Any(user => !user.IsDeleted))
            return;

        var email = configuration["ADMIN_EMAIL"]?.Trim();
        var passwordFile = configuration["ADMIN_PASSWORD_FILE"];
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

        if (!Path.IsPathFullyQualified(passwordFile))
            throw new InvalidOperationException(
                "ADMIN_PASSWORD_FILE must be an absolute mounted secret path.");

        var password = (await File.ReadAllTextAsync(passwordFile))
            .TrimEnd('\r', '\n');
        if (string.IsNullOrWhiteSpace(password))
            throw new InvalidOperationException("The admin password secret is empty.");

        // Never promote a pre-existing, possibly attacker-controlled account.
        if (await users.FindByEmailAsync(email) is not null)
            throw new InvalidOperationException(
                "The bootstrap admin email already belongs to an existing account.");

        var user = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            FirstName = "SouqCraft",
            LastName = "Admin"
        };
        var created = await users.CreateAsync(user, password);
        if (!created.Succeeded)
            throw new InvalidOperationException(
                "Admin creation failed: " +
                string.Join(", ", created.Errors.Select(error => error.Description)));

        var baseRole = await users.AddToRoleAsync(user, "User");
        if (!baseRole.Succeeded)
        {
            await users.DeleteAsync(user);
            throw new InvalidOperationException("Could not grant User role to bootstrap account.");
        }

        var assigned = await users.AddToRoleAsync(user, "Admin");
        if (!assigned.Succeeded)
        {
            var rollback = await users.DeleteAsync(user);
            if (!rollback.Succeeded)
                throw new InvalidOperationException(
                    "Failed to assign Admin role and roll back bootstrap account.");

            throw new InvalidOperationException(
                "Admin role assignment failed: " +
                string.Join(", ", assigned.Errors.Select(error => error.Description)));
        }

        logger.LogInformation("Initial administrator account created.");
    }
}
