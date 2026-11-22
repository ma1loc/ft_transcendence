using System.Security.Claims;
using Infrastructure.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace API.Middleware;

// Runs after authorization has selected the authentication scheme (cookie,
// Identity bearer or API key), but before the endpoint executes.
public sealed class DeletedUserSessionMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context, StoreContext store)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!string.IsNullOrEmpty(userId) &&
                await store.Users.AsNoTracking().AnyAsync(
                    u => u.Id == userId && u.IsDeleted, context.RequestAborted))
            {
                // Clear browser cookies; bearer tokens and API keys are rejected
                // by this per-request database check as well.
                await context.SignOutAsync(IdentityConstants.ApplicationScheme);
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                return;
            }
        }

        await next(context);
    }
}
