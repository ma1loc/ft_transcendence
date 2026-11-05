using System.Security.Claims;
using System.Text.Encodings.Web;
using Core.Entities;
using Core.Interfaces;
using Infrastructure.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Primitives;
using Microsoft.IdentityModel.Tokens;

namespace API.Authentication;

public class ApiKeyAuthenticationHandler
    : AuthenticationHandler<ApiKeyOptions>
{
    public const string SchemeName = "ApiKey";

    private readonly IApiKeyService _apiKeyService;

    public ApiKeyAuthenticationHandler(
        IOptionsMonitor<ApiKeyOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder,
        IApiKeyService apiKeyService)
        : base(options, logger, encoder)
    {
        _apiKeyService = apiKeyService;
    }

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if(!Request.Headers.TryGetValue(Options.HeaderName, out StringValues Key))
            return AuthenticateResult.NoResult();
        if(Key.IsNullOrEmpty())
            return AuthenticateResult.Fail("Invalid Api Key!");
        ApiKey? apikey = await _apiKeyService.ValidateApiKeyAsync(Key.ToString());
        if(apikey == null)
            return AuthenticateResult.Fail("Invalid Api Key!");
        await _apiKeyService.UpdateLastUsedAsync(apikey.Id);
        var Claims = new List<Claim> 
        {
            new (ClaimTypes.NameIdentifier, apikey.Id.ToString()),
            new (ClaimTypes.Name , apikey.Name),
            new ("Client_type" , "Program")
        };
        var Identity = new ClaimsIdentity(Claims, SchemeName);
        var Principal = new ClaimsPrincipal(Identity);
        var Ticket = new AuthenticationTicket(Principal, SchemeName);
       
        return AuthenticateResult.Success(Ticket);
    }
}