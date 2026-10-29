using System.Security.Authentication;
using System.Security.Claims;
using Core.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace API.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static string GetUserEmail(this ClaimsPrincipal user)
    {
        return user.FindFirstValue(ClaimTypes.Email)
            ?? throw new AuthenticationException(
                "User email claim not found.");
    }

    public static async Task<AppUser> GetUserByEmail(
        this UserManager<AppUser> userManager,
        ClaimsPrincipal user)
    {
        var email = user.GetUserEmail();

        var appUser = await userManager.Users
            .FirstOrDefaultAsync(u => u.Email == email);

        return appUser ?? throw new AuthenticationException(
            "User not found.");
    }

    public static async Task<AppUser> GetUserByEmailWithAddress(
        this UserManager<AppUser> userManager,
        ClaimsPrincipal user)
    {
        var email = user.GetUserEmail();

        var appUser = await userManager.Users
            .Include(u => u.Address)
            .FirstOrDefaultAsync(u => u.Email == email);

        return appUser ?? throw new AuthenticationException(
            "User not found.");
    }
}
