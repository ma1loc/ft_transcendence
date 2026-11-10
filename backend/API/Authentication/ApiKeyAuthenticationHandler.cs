using System.Security.Claims;
using System.Text.Encodings.Web;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Primitives;

namespace API.Authentication;

public class ApiKeyAuthenticationHandler
    : AuthenticationHandler<ApiKeyOptions>
{
    public const string SchemeName = "ApiKey";

    private readonly IApiKeyService _apiKeyService;
    private readonly ILogger<ApiKeyAuthenticationHandler> _logger;

    public ApiKeyAuthenticationHandler(
        IOptionsMonitor<ApiKeyOptions> options,
        ILoggerFactory loggerFactory,
        UrlEncoder encoder,
        IApiKeyService apiKeyService,
        ILogger<ApiKeyAuthenticationHandler> logger)
        : base(options, loggerFactory, encoder)
    {
        _apiKeyService = apiKeyService;
        _logger = logger;
    }

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.TryGetValue(Options.HeaderName, out StringValues Key))
            return AuthenticateResult.NoResult();
        if (string.IsNullOrEmpty(Key))
            return AuthenticateResult.Fail("Invalid Api Key!");
        ApiKey? apikey = await _apiKeyService.ValidateApiKeyAsync(Key.ToString());
        if (apikey == null)
            return AuthenticateResult.Fail("Invalid Api Key!");

        try
        {
            await _apiKeyService.UpdateLastUsedAsync(apikey.Id);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to update last used timestamp for API key {ApiKeyId}", apikey.Id);
        }

        var Claims = new List<Claim> 
        {
            new (ClaimTypes.NameIdentifier, apikey.UserId),
            new (ClaimTypes.Name, apikey.Name),
            new ("Client_type", "Program")
        };
        var Identity = new ClaimsIdentity(Claims, SchemeName);
        var Principal = new ClaimsPrincipal(Identity);
        var Ticket = new AuthenticationTicket(Principal, SchemeName);
       
        return AuthenticateResult.Success(Ticket);
    }
}
