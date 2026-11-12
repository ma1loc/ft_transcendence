using System.Security.Claims;
using Core.Entities;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;

namespace API.Controllers;

[ApiController]
[Route("api/account/google")]
public sealed class GoogleAuthController(
    UserManager<AppUser> userManager,
    SignInManager<AppUser> signInManager,
    IConfiguration configuration) : ControllerBase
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

        var signedIn = await signInManager.ExternalLoginSignInAsync(
            info.LoginProvider, info.ProviderKey, isPersistent: false);

        if (signedIn.Succeeded)
        {
            await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);
            return Redirect(QueryHelpers.AddQueryString(FrontendCallbackUrl(), "status", "success"));
        }

        if (signedIn.IsLockedOut || signedIn.IsNotAllowed || signedIn.RequiresTwoFactor)
            return Failure("sign_in_not_allowed");

        var verified = string.Equals(
            info.Principal.FindFirst("google:verified_email")?.Value,
            "true", StringComparison.OrdinalIgnoreCase);
        var email = info.Principal.FindFirstValue(ClaimTypes.Email);
        if (!verified || string.IsNullOrWhiteSpace(email))
            return Failure("google_email_not_verified");

        // Never auto-link an existing password account merely because emails match.
        // Explicit account linking requires a separate authenticated, CSRF-protected flow.
        if (await userManager.FindByEmailAsync(email) is not null)
            return Failure("account_exists");

        var user = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            FirstName = info.Principal.FindFirstValue(ClaimTypes.GivenName),
            LastName = info.Principal.FindFirstValue(ClaimTypes.Surname)
        };

        var created = await userManager.CreateAsync(user);
        if (!created.Succeeded)
            return Failure("account_creation_failed");

        var linked = await userManager.AddLoginAsync(user, info);
        if (!linked.Succeeded)
        {
            await userManager.DeleteAsync(user);
            return Failure("account_creation_failed");
        }

        await signInManager.SignInAsync(user, isPersistent: false);
        await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);
        return Redirect(QueryHelpers.AddQueryString(FrontendCallbackUrl(), "status", "success"));
    }

    private string FrontendCallbackUrl() =>
        configuration["Frontend:AuthCallbackUrl"] ?? "https://localhost:8443/account/auth-callback";
}
