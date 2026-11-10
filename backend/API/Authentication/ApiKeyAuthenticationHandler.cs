using System.Security.Claims;
using System.Text.Encodings.Web;
using Core.Interfaces;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Primitives;

namespace API.Authentication;

public class ApiKeyAuthenticationHandler : AuthenticationHandler<ApiKeyOptions>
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
        if (!Request.Headers.TryGetValue(Options.HeaderName, out StringValues key))
            return AuthenticateResult.NoResult();

        if (key.Count != 1 || string.IsNullOrWhiteSpace(key[0]))
            return AuthenticateResult.Fail("Invalid API key.");

        var apiKey = await _apiKeyService.ValidateApiKeyAsync(key[0]!);
        if (apiKey is null)
            return AuthenticateResult.Fail("Invalid API key.");

        try
        {
            await _apiKeyService.UpdateLastUsedAsync(apiKey.Id);
        }
        catch (Exception exception)
        {
            // Authentication must remain available even if telemetry persistence fails.
            _logger.LogWarning(exception,
                "Could not update LastUsedAt for API key {ApiKeyId}", apiKey.Id);
        }

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, apiKey.UserId),
            new Claim(ClaimTypes.Name, apiKey.Name),
            new Claim("ApiKeyId", apiKey.Id.ToString()),
            new Claim("Client_type", "Program")
        };

        var identity = new ClaimsIdentity(claims, SchemeName);
        var principal = new ClaimsPrincipal(identity);
        return AuthenticateResult.Success(new AuthenticationTicket(principal, SchemeName));
    }
}