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
    INotificationService notification,
    IRealtimeEventSender realtime
) : BaseApiController
{

    [HttpPost("register")]
    public async Task<ActionResult> Register(RegisterDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FirstName) ||
            string.IsNullOrWhiteSpace(dto.LastName) ||
            string.IsNullOrWhiteSpace(dto.Email))
            return BadRequest("First name, last name and email are required.");

        dto.FirstName = dto.FirstName.Trim();
        dto.LastName = dto.LastName.Trim();
        dto.Email = dto.Email.Trim();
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
        await notification.CreateNotificationAsync(user.Id, NotificationType.AccountCreated, null, null);
        await realtime.SendToGroupAsync("Admins", "UsersChanged", new { id = user.Id });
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
        var image = await avatarService.UpdateAsync(
            userManager.GetUserId(User), upload, cancellationToken);
        await notification.CreateNotificationAsync(user.Id, NotificationType.AvatarUpdated, null, null);
        await realtime.SendToGroupAsync("seller-" + user.Id, "SellerUpdated", new { id = user.Id });

        return Ok(image);
    }

    [Authorize]
    [HttpDelete("avatar")]
    public async Task<IActionResult> RemoveAvatar(CancellationToken cancellationToken)
    {
        var user = userManager.GetUserId(User);
        if (user is null)
            return Unauthorized();
        await avatarService.RemoveAsync(user, cancellationToken);
        await notification.CreateNotificationAsync(user, NotificationType.AvatarRemoved, null, null);
        await realtime.SendToGroupAsync("seller-" + user, "SellerUpdated", new { id = user });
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
        if (string.IsNullOrWhiteSpace(addressDto.FullName) ||
            string.IsNullOrWhiteSpace(addressDto.Line1) ||
            string.IsNullOrWhiteSpace(addressDto.City) ||
            string.IsNullOrWhiteSpace(addressDto.State) ||
            string.IsNullOrWhiteSpace(addressDto.PostalCode) ||
            string.IsNullOrWhiteSpace(addressDto.Country))
            return BadRequest("A complete shipping address and recipient name are required.");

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
        await notification.CreateNotificationAsync(user.Id, NotificationType.AddressSaved, null, null);
        return Ok(user.Address.ToDto());
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<ActionResult> UpdateProfile(UpdateProfileDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FirstName) ||
            string.IsNullOrWhiteSpace(dto.LastName))
            return BadRequest("First name and last name cannot be blank.");

        var user = await userManager.GetUserAsync(User);

        if (user is null)
            return Unauthorized();

        user.FirstName = dto.FirstName.Trim();
        user.LastName = dto.LastName.Trim();

        var result = await userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
                ModelState.AddModelError(error.Code, error.Description);

            return ValidationProblem();
        }
        await notification.CreateNotificationAsync(user.Id, NotificationType.ProfileUpdated, null, null);
        await realtime.SendToGroupAsync("seller-" + user.Id, "SellerUpdated", new { id = user.Id });
        await realtime.SendToGroupAsync("Admins", "UsersChanged", new { id = user.Id });
        return NoContent();
    }
}
