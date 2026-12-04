using System.Text.RegularExpressions;

namespace API.Extensions;

public static class StripeConfigurationExtensions
{
    public static ConfigurationManager AddStripeSecrets(this ConfigurationManager configuration)
    {
        var secretsPath = configuration["STRIPE_SECRETS_PATH"];
        if (string.IsNullOrWhiteSpace(secretsPath))
            return configuration;

        var secretKey = File.ReadAllText(Path.Combine(secretsPath, "Stripe__SecretKey")).Trim();
        var webhookSecret = File.ReadAllText(Path.Combine(secretsPath, "Stripe__WebhookSecret")).Trim();
        var publishableKey = File.ReadAllText(Path.Combine(secretsPath, "Stripe__PublishableKey")).Trim();

        // Empty files mean Stripe was explicitly disabled by the fetch job.
        if (secretKey.Length != 0 || webhookSecret.Length != 0 || publishableKey.Length != 0)
        {
            if (!Regex.IsMatch(secretKey, @"\Ask_test_[A-Za-z0-9_]+\z") ||
                !Regex.IsMatch(webhookSecret, @"\Awhsec_[A-Za-z0-9_]+\z") ||
                !Regex.IsMatch(publishableKey, @"\Apk_test_[A-Za-z0-9_]+\z"))
                throw new InvalidOperationException(
                    "Stripe requires a test API key, webhook signing secret, and test publishable key from Infisical.");
        }

        configuration["Stripe:SecretKey"] = secretKey;
        configuration["Stripe:WebhookSecret"] = webhookSecret;
        configuration["Stripe:PublishableKey"] = publishableKey;
        return configuration;
    }
}
