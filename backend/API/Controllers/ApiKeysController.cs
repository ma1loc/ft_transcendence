using Core.Interfaces;
using Core.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using API.DTOs;
using Core.Specifications;
namespace API.Controllers;

[Authorize]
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
        return CreatedAtAction(nameof(GetApiKey), new { id = ApikeyEntity.Id }, returnedObj);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult> GetApiKey(int id)
    {
        var appUser = await userManager.GetUserAsync(User);
        if (appUser == null)
            return Unauthorized();

        var apiKey = await repository.GetByIdAsync(id);

        if (apiKey == null || apiKey.UserId != appUser.Id)
            return NotFound();

        return Ok(new
        {
            apiKey.Id,
            apiKey.Name,
            apiKey.KeyPrefix,
            apiKey.KeySuffix,
            apiKey.IsActive,
            apiKey.CreatedAt,
            apiKey.LastUsedAt
        });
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

        repository.Remove(apiKey);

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
        var spec = new ApiKeysByUserSpecification(appUser.Id);
        var apikeys = await repository.ListAsync(spec);
        var result = apikeys
            .Select(k => new
            {
                k.Id,
                k.Name,
                k.KeyPrefix,
                k.KeySuffix,
                k.IsActive,
                k.CreatedAt,
                k.LastUsedAt
            });

        return Ok(result);
    }
}
