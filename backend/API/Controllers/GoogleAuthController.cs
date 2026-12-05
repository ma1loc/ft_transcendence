using System.Security.Claims;
using Core.Entities;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;
using Core.Interfaces;

namespace API.Controllers;

[ApiController]
[Route("api/account/google")]
public sealed class GoogleAuthController(
    UserManager<AppUser> userManager,
    SignInManager<AppUser> signInManager,
    IConfiguration configuration,
    IRealtimeEventSender realtime) : ControllerBase
{
    [HttpGet("login")]
    public IActionResult Login()
    {
        if (string.IsNullOrWhiteSpace(configuration["Authentication:Google:ClientId"]) ||
            string.IsNullOrWhiteSpace(configuration["Authentication:Google:ClientSecret"]))
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                "Google authentication is not configured.");

        var callback = Url.Action(nameof(Callback), "GoogleAuth")
            ?? "/api/account/google/callback";
        var properties = signInManager.ConfigureExternalAuthenticationProperties(
            GoogleDefaults.AuthenticationScheme, callback);

        return Challenge(properties, GoogleDefaults.AuthenticationScheme);
    }

    // Google first returns to /signin-google (handled by the authentication middleware).
    // The middleware then redirects to this application callback.
    [HttpGet("callback")]
    public async Task<IActionResult> Callback([FromQuery] string? remoteError = null)
    {
        IActionResult Failure(string code) => Redirect(
            QueryHelpers.AddQueryString(FrontendCallbackUrl(), "error", code));

        if (remoteError is not null)
            return Failure("google_failed");

        var info = await signInManager.GetExternalLoginInfoAsync();
        if (info is null || info.LoginProvider != GoogleDefaults.AuthenticationScheme)
            return Failure("google_failed");

        // Reject deleted users before any external-login cookie can be issued.
        var linkedUser = await userManager.FindByLoginAsync(
            info.LoginProvider, info.ProviderKey);
        if (linkedUser?.IsDeleted == true)
            return Failure("sign_in_not_allowed");

        var signedIn = await signInManager.ExternalLoginSignInAsync(
            info.LoginProvider, info.ProviderKey, isPersistent: false);

        if (signedIn.Succeeded)
        {
            // Existing Google accounts created before roles were introduced
            // must also receive the default User role.
            var existingUser = await userManager.FindByLoginAsync(
                info.LoginProvider, info.ProviderKey);

            if (existingUser is null || !await EnsureUserRoleAsync(existingUser))
            {
                await signInManager.SignOutAsync();
                await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);
                return Failure("account_role_failed");
            }

            // Reissue the cookie with the latest role claims.
            await signInManager.RefreshSignInAsync(existingUser);
            await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);
            return Redirect(QueryHelpers.AddQueryString(FrontendCallbackUrl(), "status", "success"));
        }

        if (signedIn.IsLockedOut || signedIn.IsNotAllowed || signedIn.RequiresTwoFactor)
            return Failure("sign_in_not_allowed");

        var verified = string.Equals(
            info.Principal.FindFirst("google:email_verified")?.Value,
            "true", StringComparison.OrdinalIgnoreCase);
        var email = info.Principal.FindFirstValue(ClaimTypes.Email);
        if (!verified || string.IsNullOrWhiteSpace(email))
            return Failure("google_email_not_verified");

        // Never auto-link an existing password account merely because emails match.
        // Explicit account linking requires a separate authenticated, CSRF-protected flow.
        if (await userManager.FindByEmailAsync(email) is not null)
            return Failure("account_exists");

        var firstName = info.Principal.FindFirstValue(ClaimTypes.GivenName);
        var lastName = info.Principal.FindFirstValue(ClaimTypes.Surname);
        if (firstName?.Length > AppUser.MaxNameLength ||
            lastName?.Length > AppUser.MaxNameLength)
            return Failure("account_creation_failed");

        var user = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            FirstName = firstName,
            LastName = lastName
        };

        var created = await userManager.CreateAsync(user);
        if (!created.Succeeded)
            return Failure("account_creation_failed");

        // Assign User before issuing an authentication cookie.
        if (!await EnsureUserRoleAsync(user))
        {
            var rollback = await userManager.DeleteAsync(user);
            if (!rollback.Succeeded)
                throw new InvalidOperationException(
                    "Failed to assign User role and roll back Google registration.");

            return Failure("account_role_failed");
        }

        var linked = await userManager.AddLoginAsync(user, info);
        if (!linked.Succeeded)
        {
            await userManager.DeleteAsync(user);
            return Failure("account_creation_failed");
        }

        await signInManager.SignInAsync(user, isPersistent: false);
        await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);
        await realtime.SendToGroupAsync("Admins", "UsersChanged", new { id = user.Id });
        return Redirect(QueryHelpers.AddQueryString(FrontendCallbackUrl(), "status", "success"));
    }

    private async Task<bool> EnsureUserRoleAsync(AppUser user)
    {
        if (await userManager.IsInRoleAsync(user, "User"))
            return true;

        var result = await userManager.AddToRoleAsync(user, "User");
        return result.Succeeded;
    }

    private string FrontendCallbackUrl() =>
        configuration["Frontend:AuthCallbackUrl"] ?? "https://localhost:8443/account/auth-callback";
}
