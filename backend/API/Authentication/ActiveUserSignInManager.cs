using Core.Entities;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace API.Authentication;

// The built-in /api/login endpoint uses SignInManager. This check also applies
// to existing external logins, including Google.
public sealed class ActiveUserSignInManager : SignInManager<AppUser>
{
    public ActiveUserSignInManager(
        UserManager<AppUser> userManager,
        IHttpContextAccessor contextAccessor,
        IUserClaimsPrincipalFactory<AppUser> claimsFactory,
        IOptions<IdentityOptions> optionsAccessor,
        ILogger<SignInManager<AppUser>> logger,
        IAuthenticationSchemeProvider schemes,
        IUserConfirmation<AppUser> confirmation)
        : base(userManager, contextAccessor, claimsFactory, optionsAccessor,
            logger, schemes, confirmation)
    {
    }

    public override Task<bool> CanSignInAsync(AppUser user) =>
        user.IsDeleted ? Task.FromResult(false) : base.CanSignInAsync(user);
}
