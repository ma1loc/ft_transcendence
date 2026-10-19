using Microsoft.EntityFrameworkCore;
using Infrastructure.Data;
using Core.Interfaces;
using API.Middleware;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
var connectionString = builder.Configuration.GetConnectionString("SkinetDb");

if (string.IsNullOrWhiteSpace(connectionString))
{
    var secretPath = Environment.GetEnvironmentVariable("CONNECTION_STRING_FILE");
    if (!string.IsNullOrWhiteSpace(secretPath) && File.Exists(secretPath))
    {
        connectionString = File.ReadAllText(secretPath).Trim();
    }
}

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Connection string 'SkinetDb' was not configured. " +
        "Set ConnectionStrings__SkinetDb or CONNECTION_STRING_FILE.");
}

builder.Services.AddDbContext<StoreContext>(opt =>
    opt.UseSqlServer(connectionString)
);

builder.Services.AddControllers();

builder.Services.AddScoped(
    typeof(IGenericRepository<>),
    typeof(GenericRepository<>)
);


builder.Services.AddCors();

var app = builder.Build();

app.UseMiddleware<ExceptionMiddleware>();

app.UseCors(options => options
    .AllowAnyHeader()
    .AllowAnyMethod()
    .WithOrigins(
        "http://localhost:4200",
        "https://localhost:4200"));

app.MapControllers();

try
{
    using var scope = app.Services.CreateScope();

    var services = scope.ServiceProvider;

    var context = services.GetRequiredService<StoreContext>();

    // Apply pending migrations.
    await context.Database.MigrateAsync();

    // Insert initial products if the table is empty.
    await StoreContextSeed.SeedAsync(context);
}
catch (Exception ex)
{
    app.Logger.LogCritical(
        ex,
        "An error occurred during database initialization"
    );

    throw;
}
app.Run();

