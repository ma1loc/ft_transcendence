namespace API.Extensions;

public static class GoogleOAuthConfigurationExtensions
{
    public static ConfigurationManager AddGoogleOAuthSecrets(
        this ConfigurationManager configuration)
    {
        var secretsPath = configuration["GOOGLE_OAUTH_SECRETS_PATH"];
        if (string.IsNullOrWhiteSpace(secretsPath))
            return configuration;

        // Compose publishes these files only after the Infisical fetch succeeds.
        foreach (var (fileName, configurationKey) in new[]
        {
            ("GOOGLE_CLIENT_ID", "Authentication:Google:ClientId"),
            ("GOOGLE_CLIENT_SECRET", "Authentication:Google:ClientSecret"),
            ("FRONTEND_AUTH_CALLBACK_URL", "Frontend:AuthCallbackUrl")
        })
        {
            var value = File.ReadAllText(Path.Combine(secretsPath, fileName)).Trim();
            if (string.IsNullOrWhiteSpace(value))
                throw new InvalidOperationException($"Google OAuth setting {fileName} is empty.");

            configuration[configurationKey] = value;
        }

        return configuration;
    }
}
