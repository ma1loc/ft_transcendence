using Infrastructure;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

var databaseConnection = builder.Configuration.GetConnectionString("Default")
    ?? DatabaseConnection.FromSecretFile(
        builder.Configuration["DB_SERVER"],
        builder.Configuration["DB_NAME"],
        builder.Configuration["DB_USER"],
        builder.Configuration["DB_SA_PASSWORD_FILE"],
        builder.Configuration["CONNECT_TIME_OUT"]);
var redisConnection = builder.Configuration["REDIS_CONNECTION"] ?? "redis:6379";

builder.Services.AddDbContext<StoreContext>(options => options.UseSqlServer(databaseConnection));
builder.Services.AddSingleton<IConnectionMultiplexer>(_ => ConnectionMultiplexer.Connect(redisConnection));
builder.Services.AddHealthChecks()
    .AddDbContextCheck<StoreContext>("sqlserver")
    .AddCheck<RedisHealthCheck>("redis");
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthChecks("/health");
app.MapControllers();

app.Run();
