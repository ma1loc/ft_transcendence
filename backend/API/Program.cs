using Microsoft.EntityFrameworkCore;
using Infrastructure.Data;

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

var app = builder.Build();

app.MapControllers();

app.Run();

