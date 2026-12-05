using System.Security.Claims;
using Core.Entities;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;

namespace API.Authentication;

// Refreshes the authentication cookie when a user's roles change in the database,
// while still running Identity's security stamp check for deletes and password changes.
public static class RoleCookieValidator
{
    public static async Task ValidatePrincipalAsync(CookieValidatePrincipalContext context)
    {
        await SecurityStampValidator.ValidatePrincipalAsync(context);

        if (context.Principal is null)
        {
            return;
        }

        var services = context.HttpContext.RequestServices;
        var userManager = services.GetRequiredService<UserManager<AppUser>>();
        var signInManager = services.GetRequiredService<SignInManager<AppUser>>();

        var user = await userManager.GetUserAsync(context.Principal);

        if (user is null || user.IsDeleted)
        {
            return;
        }

        var currentRoles = await userManager.GetRolesAsync(user);
        var currentRoleSet = new HashSet<string>(currentRoles, StringComparer.OrdinalIgnoreCase);

        var claimRoleSet = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var roleClaims = context.Principal.FindAll(ClaimTypes.Role);

        foreach (var claim in roleClaims)
        {
            claimRoleSet.Add(claim.Value);
        }

        if (currentRoleSet.SetEquals(claimRoleSet))
        {
            return;
        }

        var newPrincipal = await signInManager.CreateUserPrincipalAsync(user);
        context.ReplacePrincipal(newPrincipal);
        context.ShouldRenew = true;
    }
}
