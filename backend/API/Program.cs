using Infrastructure;
using Infrastructure.Data;
using Core.Interfaces;
using API.Middleware;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

var databaseConnection = builder.Configuration.GetConnectionString("Default")
    ?? DatabaseConnection.FromSecretFile(
        builder.Configuration["DB_SERVER"],
        builder.Configuration["DB_NAME"],
        builder.Configuration["DB_USER"],
        builder.Configuration["DB_SA_PASSWORD_FILE"]);
var redisConnection = builder.Configuration["REDIS_CONNECTION"] ?? "redis:6379";

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(databaseConnection));
builder.Services.AddDbContext<StoreContext>(options => options.UseSqlServer(databaseConnection));
builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
builder.Services.AddCors();
builder.Services.AddSingleton<IConnectionMultiplexer>(_ => ConnectionMultiplexer.Connect(redisConnection));
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>("sqlserver")
    .AddCheck<RedisHealthCheck>("redis");
builder.Services.AddOpenApi();

var app = builder.Build();
app.UseMiddleware<ExceptionMiddleware>();
app.UseCors(options => options.AllowAnyHeader().AllowAnyMethod()
    .WithOrigins("http://localhost:4200", "https://localhost:4200"));

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthChecks("/health");
app.MapControllers();
try
{
    using var scope = app.Services.CreateScope();
    var store = scope.ServiceProvider.GetRequiredService<StoreContext>();
    await store.Database.MigrateAsync();
    await StoreContextSeed.SeedAsync(store);
}
catch (Exception ex)
{
    app.Logger.LogCritical(ex, "Product database initialization failed");
    throw;
}
app.Run();
