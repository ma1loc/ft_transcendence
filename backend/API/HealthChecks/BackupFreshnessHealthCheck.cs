using System.Globalization;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Options;

namespace API.HealthChecks;

public sealed class BackupStatusOptions
{
    public string StatusFilePath { get; set; } = "/run/backup-status/last-success";
    public int MaxAgeHours { get; set; } = 26;
}

public sealed class BackupFreshnessHealthCheck(
    IOptions<BackupStatusOptions> options,
    TimeProvider clock) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var settings = options.Value;
        HealthCheckResult Result(DateTimeOffset? lastSuccess, string state, bool healthy = false)
        {
            var data = new Dictionary<string, object>
            {
                ["lastSuccessfulAt"] = lastSuccess is { } timestamp ? timestamp : null!,
                ["maxAgeHours"] = settings.MaxAgeHours,
                ["state"] = state
            };
            return healthy
                ? HealthCheckResult.Healthy(data: data)
                : HealthCheckResult.Degraded("A recent successful backup cannot be confirmed.", data: data);
        }

        try
        {
            var value = await File.ReadAllTextAsync(settings.StatusFilePath, cancellationToken);
            if (!DateTimeOffset.TryParse(value.Trim(), CultureInfo.InvariantCulture,
                    DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal, out var lastSuccess))
                return Result(null, "invalid");

            var age = clock.GetUtcNow() - lastSuccess;
            if (age < TimeSpan.Zero)
                return Result(lastSuccess, "future_timestamp");

            return age <= TimeSpan.FromHours(settings.MaxAgeHours)
                ? Result(lastSuccess, "recent", healthy: true)
                : Result(lastSuccess, "stale");
        }
        catch (FileNotFoundException) { return Result(null, "missing"); }
        catch (DirectoryNotFoundException) { return Result(null, "missing"); }
        catch (IOException) { return Result(null, "unreadable"); }
        catch (UnauthorizedAccessException) { return Result(null, "unreadable"); }
    }
}
