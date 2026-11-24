using API.DTOs;
using Core.Entities;
using Core.Interfaces;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Infrastructure.Services;
using Core.Enums;

namespace API.Controllers;

[Authorize]
public class ApiKeysController(
    IApiKeyService apiKeyService,
    UserManager<AppUser> userManager,
    IGenericRepository<ApiKey> repository,
    INotificationService notification) : BaseApiController
{
    [HttpPost]
    public async Task<ActionResult> CreateApiKey(CreateApiKeyDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest("API key name is required.");

        var appUser = await userManager.GetUserAsync(User);
        if (appUser is null)
            return Unauthorized();

        var key = apiKeyService.GenerateApiKey();
        var entity = new ApiKey
        {
            Name = request.Name.Trim(),
            UserId = appUser.Id,
            KeyHash = apiKeyService.HashApiKey(key),
            IsActive = true,
            KeyPrefix = key[..6],
            KeySuffix = key[^4..],
            CreatedAt = DateTime.UtcNow
        };

        repository.Add(entity);
        if (!await repository.SaveAllAsync())
            return BadRequest("Could not create API key.");
        await notification.CreateNotificationAsync(appUser.Id, NotificationType.ApiKeyCreated, null, null);
        return CreatedAtAction(nameof(GetApiKey), new { id = entity.Id }, new
        {
            entity.Id,
            entity.Name,
            ApiKey = key,
            entity.CreatedAt
        });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult> GetApiKey(int id)
    {
        var userId = userManager.GetUserId(User);
        if (userId is null)
            return Unauthorized();

        var apiKey = await repository.GetByIdAsync(id);
        if (apiKey is null || apiKey.UserId != userId)
            return NotFound();

        return Ok(ToResponse(apiKey));
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> RevokeApiKey(int id)
    {
        var userId = userManager.GetUserId(User);
        if (userId is null)
            return Unauthorized();

        var apiKey = await repository.GetByIdAsync(id);
        if (apiKey is null || apiKey.UserId != userId)
            return NotFound();

        repository.Remove(apiKey);

        if (!await repository.SaveAllAsync())
            return BadRequest("Could not revoke API key.");
        await notification.CreateNotificationAsync(userId, NotificationType.ApiKeyRevoked, null, null);
        return NoContent();
    }

    [HttpGet]
    public async Task<ActionResult> GetApiKeys()
    {
        var userId = userManager.GetUserId(User);
        if (userId is null)
            return Unauthorized();

        var keys = await repository.ListAsync(new ApiKeysByUserSpecification(userId));
        return Ok(keys.Select(ToResponse));
    }

    private static object ToResponse(ApiKey key) => new
    {
        key.Id,
        key.Name,
        key.KeyPrefix,
        key.KeySuffix,
        key.IsActive,
        key.CreatedAt,
        key.LastUsedAt
    };
}