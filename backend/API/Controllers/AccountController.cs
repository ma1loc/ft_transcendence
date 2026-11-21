using API.DTOs;
using API.Extensions;
using API.Services;
using Core.Entities;
using Core.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Core.Interfaces;
using Infrastructure.Services;
using Core.Enums;

namespace API.Controllers;

public class AccountController(
    UserManager<AppUser> userManager,
    SignInManager<AppUser> signInManager,
    IAvatarService avatarService,
    INotificationService notification
) : BaseApiController
{

    [HttpPost("register")]
    public async Task<ActionResult> Register(RegisterDto dto)
    {
        var user = new AppUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FirstName = dto.FirstName,
            LastName = dto.LastName
        };

        var result = await userManager.CreateAsync(user, dto.Password);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
                ModelState.AddModelError(error.Code, error.Description);

            return ValidationProblem();
        }

        var roleResult = await userManager.AddToRoleAsync(user, "User");

        if (!roleResult.Succeeded)
        {
            var rollbackResult = await userManager.DeleteAsync(user);

            if (!rollbackResult.Succeeded)
                throw new InvalidOperationException(
                    "Failed to assign Buyer role and roll back user creation.");

            foreach (var error in roleResult.Errors)
                ModelState.AddModelError(error.Code, error.Description);

            return ValidationProblem();
        }
        await notification.CreateNotificationAsync(user.Id, NotificationType.AccountCreated, null);
        return Ok();
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<ActionResult> Logout()
    {
        await signInManager.ForgetTwoFactorClientAsync();
        await signInManager.SignOutAsync();
        return NoContent();
    }

    [Authorize]
    [HttpGet("user-info")]
    public async Task<ActionResult> GetUserInfo()
    {
        var user = await userManager.GetUserWithAddressAsync(User);

        if (user is null)
            return Unauthorized();

        var roles = await userManager.GetRolesAsync(user);

        return Ok(new
        {
            user.Id,
            user.FirstName,
            user.LastName,
            user.Email,
            Address = user.Address?.ToDto(),
            Avatar = user.Avatar,
            Roles = roles
        });
    }

    [Authorize]
    [HttpPut("avatar")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<Image>> UpdateAvatar(
        [FromForm] AvatarUploadDto request, CancellationToken cancellationToken)
    {
        var user = await userManager.GetUserWithAddressAsync(User);
        if (user is null)
            return Unauthorized();
        var upload = new ImageUpload(
            request.Image.FileName,
            request.Image.ContentType,
            request.Image.Length,
            request.Image.OpenReadStream);
        await notification.CreateNotificationAsync(user.Id, NotificationType.AvatarUpdated, null);

        return Ok(await avatarService.UpdateAsync(
            userManager.GetUserId(User), upload, cancellationToken));
    }

    [Authorize]
    [HttpDelete("avatar")]
    public async Task<IActionResult> RemoveAvatar(CancellationToken cancellationToken)
    {
        var user = userManager.GetUserId(User);
        if (user is null)
            return Unauthorized();
        await avatarService.RemoveAsync(user, cancellationToken);
        await notification.CreateNotificationAsync(user, NotificationType.AvatarRemoved, null);
        return NoContent();
    }

    [HttpGet("auth-status")]
    public ActionResult GetAuthStatus()
    {
        return Ok(new
        {
            IsAuthenticated = User.Identity?.IsAuthenticated ?? false
        });
    }

    [Authorize]
    [HttpPost("address")]
    [HttpPut("address")]
    public async Task<ActionResult<AddressDto>> CreateOrUpdateAddress(
        AddressDto addressDto)
    {
        var user = await userManager.GetUserWithAddressAsync(User);

        if (user is null)
            return Unauthorized();

        if (user.Address == null)
            user.Address = addressDto.ToEntity();
        else
            user.Address.UpdateFromDto(addressDto);

        var result = await userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
                ModelState.AddModelError(error.Code, error.Description);

            return ValidationProblem();
        }
        await notification.CreateNotificationAsync(user.Id, NotificationType.AddressSaved, null);
        return Ok(user.Address.ToDto());
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<ActionResult> UpdateProfile(UpdateProfileDto dto)
    {
        var user = await userManager.GetUserAsync(User);

        if (user is null)
            return Unauthorized();

        user.FirstName = dto.FirstName;
        user.LastName = dto.LastName;

        var result = await userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
                ModelState.AddModelError(error.Code, error.Description);

            return ValidationProblem();
        }
        await notification.CreateNotificationAsync(user.Id, NotificationType.ProfileUpdated, null);
        return NoContent();
    }
}
