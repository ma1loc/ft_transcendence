using Core.Interfaces;
using Core.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using API.DTOs;
using Core.Specifications;
namespace API.Controllers;

[Authorize(AuthenticationSchemes = "Identity.Bearer")]
public class ApiKeysController(IApiKeyService apikeyservice,
                                UserManager<AppUser> userManager, 
                                IGenericRepository<ApiKey> repository) : BaseApiController
{
    [HttpPost]
    public async Task<ActionResult> CreateApiKey(CreateApiKeyDto request)
    {
        var appUser = await userManager.GetUserAsync(User);
        if (appUser == null)
            return Unauthorized();
        string Key = apikeyservice.GenerateApiKey();
        string HashedKey = apikeyservice.HashApiKey(Key);
        var ApikeyEntity = new ApiKey
        {
            Name = request.Name,
            UserId = appUser.Id,
            User = appUser,
            KeyHash = HashedKey,
            IsActive = true,
            KeyPrefix = Key.Substring(0, 6),
            KeySuffix = Key.Substring(Key.Length - 4),
            CreatedAt = DateTime.UtcNow
        };
        repository.Add(ApikeyEntity);
        var result = await repository.SaveAllAsync();
        if(!result)
            return BadRequest();
        var returnedObj = new
        {
            Id = ApikeyEntity.Id,
            Name = request.Name,
            ApiKey = Key,
            CreatedAt = ApikeyEntity.CreatedAt
        };
        return Created("", returnedObj);
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> RevokeApiKey(int id)
    {
        var appUser = await userManager.GetUserAsync(User);
        if (appUser == null)
            return Unauthorized();

        var apiKey = await repository.GetByIdAsync(id);

        if (apiKey == null || apiKey.UserId != appUser.Id)
            return NotFound();

        if (!apiKey.IsActive)
            return NoContent();

        apiKey.IsActive = false;

        var result = await repository.SaveAllAsync();

        if (!result)
            return BadRequest();

        return NoContent();
    }
    [HttpGet]
    public async Task<ActionResult> GetApiKeys()
    {
        var appUser = await userManager.GetUserAsync(User);
        if(appUser == null)
            return Unauthorized();
        var apikeys = await repository.ListAllAsync();
        var result = apikeys
            .Where(k => k.UserId == appUser.Id)
            .Select(k => new
            {
                k.Id,
                k.Name,
                ApiKey = $"{k.KeyPrefix}****************{k.KeySuffix}",
                k.IsActive,
                k.CreatedAt,
                k.LastUsedAt
            });

        return Ok(result);
    }
}   