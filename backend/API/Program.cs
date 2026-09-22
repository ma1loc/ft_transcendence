using Infrastructure;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

var databaseConnection = builder.Configuration.GetConnectionString("Default")
    ?? BuildDatabaseConnection(builder.Configuration);
var redisConnection = builder.Configuration["REDIS_CONNECTION"] ?? "redis:6379";

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(databaseConnection));
builder.Services.AddSingleton<IConnectionMultiplexer>(_ => ConnectionMultiplexer.Connect(redisConnection));
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>("sqlserver")
    .AddCheck<RedisHealthCheck>("redis");
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthChecks("/health");

app.Run();

static string BuildDatabaseConnection(IConfiguration configuration)
{
    var passwordFile = configuration["DB_SA_PASSWORD_FILE"] ?? "/run/secrets/db_sa_password";
    var password = File.ReadAllText(passwordFile).Trim();
    var server = configuration["DB_SERVER"] ?? "mssql,1433";
    var database = configuration["DB_NAME"] ?? "Ecommerce";
    var user = configuration["DB_USER"] ?? "sa";

    return $"Server={server};Database={database};User Id={user};Password={password};Encrypt=True;TrustServerCertificate=True";
}
