#!/usr/bin/env bash
set -euo pipefail

repo_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
test_dir=$(mktemp -d)
trap 'rm -rf -- "$test_dir"' EXIT

# Exercise the real endpoint middleware and backup check without Docker or a database.
cat > "$test_dir/StatusChecks.csproj" <<EOF
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="$repo_root/backend/API/Extensions/HealthStatusExtensions.cs" Link="HealthStatusExtensions.cs" />
    <Compile Include="$repo_root/backend/API/HealthChecks/BackupFreshnessHealthCheck.cs" Link="BackupFreshnessHealthCheck.cs" />
  </ItemGroup>
</Project>
EOF

cat > "$test_dir/Program.cs" <<'CS'
using API.Extensions;
using API.HealthChecks;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using System.Text.Json;

var marker = Path.Combine(AppContext.BaseDirectory, "last-success");
var now = DateTimeOffset.Parse("2026-11-30T12:00:00Z");
var sql = HealthCheckResult.Healthy();
var redis = HealthCheckResult.Healthy();
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<TimeProvider>(new FixedTimeProvider(now));
builder.Services.Configure<BackupStatusOptions>(options => options.StatusFilePath = marker);
builder.Services.AddHealthChecks()
    .AddCheck("sqlserver", () => sql, tags: ["readiness"])
    .AddCheck("redis", () => redis, tags: ["readiness"])
    .AddCheck<BackupFreshnessHealthCheck>("backups", tags: ["status"]);
await using var app = builder.Build();
app.MapHealthChecks("/health", new HealthCheckOptions
{
    Predicate = registration => registration.Tags.Contains("readiness")
});
app.MapServiceStatus();
var endpoints = ((IEndpointRouteBuilder)app).DataSources.SelectMany(source => source.Endpoints)
    .OfType<RouteEndpoint>().ToDictionary(endpoint => endpoint.RoutePattern.RawText!);

async Task<(int Code, string Body, string Cache, string Type)> Request(string path)
{
    using var scope = app.Services.CreateScope();
    var context = new DefaultHttpContext { RequestServices = scope.ServiceProvider };
    context.Response.Body = new MemoryStream();
    await endpoints[path].RequestDelegate!(context);
    context.Response.Body.Position = 0;
    return (context.Response.StatusCode, await new StreamReader(context.Response.Body).ReadToEndAsync(),
        context.Response.Headers.CacheControl.ToString(), context.Response.ContentType ?? "");
}

foreach (var scenario in new[] { "recent", "missing", "stale", "invalid", "future_timestamp", "boundary", "sql_failed", "redis_failed" })
{
    File.Delete(marker);
    if (scenario != "missing")
        await File.WriteAllTextAsync(marker, scenario switch
        {
            "invalid" => "PRIVATE_INVALID_CONTENT",
            "stale" => now.AddHours(-27).ToString("O"),
            "future_timestamp" => now.AddMinutes(1).ToString("O"),
            "boundary" => now.AddHours(-26).ToString("O"),
            _ => now.AddHours(-1).ToString("O")
        });
    sql = scenario == "sql_failed" ? HealthCheckResult.Unhealthy("PRIVATE_DATABASE", new Exception("PRIVATE_TRACE")) : HealthCheckResult.Healthy();
    redis = scenario == "redis_failed" ? HealthCheckResult.Unhealthy("PRIVATE_REDIS") : HealthCheckResult.Healthy();
    var backupHealthy = scenario is "recent" or "boundary" or "sql_failed" or "redis_failed";
    var dependencyFailed = scenario is "sql_failed" or "redis_failed";
    var healthy = backupHealthy && !dependencyFailed;
    var response = await Request("/health/status");
    using var json = JsonDocument.Parse(response.Body);
    var root = json.RootElement;
    if (response.Code != (healthy ? 200 : 503)) throw new Exception("Wrong HTTP code: " + scenario);
    if (root.GetProperty("status").GetString() != (healthy ? "healthy" : dependencyFailed ? "unhealthy" : "degraded")) throw new Exception("Wrong aggregate state");
    var services = root.GetProperty("services");
    if (services.GetProperty("api").GetString() != "healthy") throw new Exception("API reachability confused with readiness");
    if (services.GetProperty("sqlserver").GetString() != sql.Status.ToString().ToLowerInvariant()) throw new Exception("Wrong SQL state");
    if (services.GetProperty("redis").GetString() != redis.Status.ToString().ToLowerInvariant()) throw new Exception("Wrong Redis state");
    if (services.GetProperty("backups").GetString() != (backupHealthy ? "healthy" : "degraded")) throw new Exception("Wrong backup state");
    var backup = root.GetProperty("backups");
    if (backup.GetProperty("state").GetString() != (backupHealthy ? "recent" : scenario)) throw new Exception("Wrong backup reason");
    if (backup.GetProperty("maxAgeHours").GetInt32() != 26) throw new Exception("Wrong freshness threshold");
    if (scenario is "missing" or "invalid" && backup.GetProperty("lastSuccessfulAt").ValueKind != JsonValueKind.Null) throw new Exception("Unknown backup time must be null");
    if (!DateTimeOffset.TryParse(root.GetProperty("checkedAt").GetString(), out _)) throw new Exception("Missing check timestamp");
    if (response.Body.Contains("PRIVATE") || !response.Cache.Contains("no-store") || !response.Type.StartsWith("application/json")) throw new Exception("Unsafe public response");
    var legacy = await Request("/health");
    if (legacy.Code != (dependencyFailed ? 503 : 200) || legacy.Body != (dependencyFailed ? "Unhealthy" : "Healthy")) throw new Exception("Legacy readiness changed: " + scenario);
    Console.WriteLine(scenario + ": status, dependency states, redaction, cache headers, and readiness isolation passed");
}

sealed class FixedTimeProvider(DateTimeOffset now) : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => now;
}
CS

dotnet run --project "$test_dir/StatusChecks.csproj" --configuration Release --verbosity quiet

# Substitute only SQLCMD and the backup directory in a disposable script copy.
# No real SQL connection, password, backup, or Docker volume is used.
python3 - "$repo_root" <<'PY'
from pathlib import Path
from datetime import datetime, timezone
import os
import subprocess
import sys
import tempfile

source = (Path(sys.argv[1]) / 'scripts/backup.sh').read_text()
with tempfile.TemporaryDirectory(prefix='souqcraft-backup-status-') as temporary:
    root = Path(temporary)
    backups = root / 'backups'
    backups.mkdir()
    sqlcmd = root / 'sqlcmd'
    sqlcmd.write_text('#!/bin/sh\nexit "$FAKE_SQL_EXIT"\n')
    sqlcmd.chmod(0o755)
    password = root / 'password'
    password.write_text('test-only-placeholder')
    marker = root / 'status' / 'last-success'
    script = root / 'backup.sh'
    script.write_text(source.replace('/opt/mssql-tools18/bin/sqlcmd', str(sqlcmd))
        .replace('/var/opt/mssql/backup', str(backups)))
    environment = dict(os.environ, DB_SA_PASSWORD_FILE=str(password), DB_NAME='TestDatabase',
        DB_SERVER='fake', DB_USER='fake', BACKUP_RETENTION_DAYS='7',
        BACKUP_STATUS_FILE=str(marker), FAKE_SQL_EXIT='1')
    def run():
        return subprocess.run(['bash', str(script)], env=environment, capture_output=True, text=True)
    assert run().returncode != 0 and not marker.exists(), 'Failed SQL created a success marker'
    environment['FAKE_SQL_EXIT'] = '0'
    assert run().returncode == 0 and marker.is_file(), 'Successful SQL did not publish a marker'
    timestamp = datetime.fromisoformat(marker.read_text().strip().replace('Z', '+00:00'))
    assert abs((datetime.now(timezone.utc) - timestamp).total_seconds()) < 30
    assert marker.stat().st_mode & 0o777 == 0o644, 'Non-root API cannot read the marker'
    marker.write_text('2020-01-01T00:00:00Z\n')
    previous = marker.read_bytes()
    environment['FAKE_SQL_EXIT'] = '1'
    assert run().returncode != 0 and marker.read_bytes() == previous, 'Failed SQL refreshed the marker'
    assert not list(marker.parent.glob('last-success.*')), 'Temporary metadata files remain'
print('Backup publication passed: only successful SQL updates metadata; failures preserve the previous timestamp.')
PY
