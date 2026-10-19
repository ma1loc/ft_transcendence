using Infrastructure.Configuration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Infrastructure.Data;

public sealed class StoreContextFactory
    : IDesignTimeDbContextFactory<StoreContext>
{
    public StoreContext CreateDbContext(string[] args)
    {
        var connection =
            Environment.GetEnvironmentVariable("DESIGN_TIME_CONNECTION")
            ?? Environment.GetEnvironmentVariable("ConnectionStrings__Default")
            ?? DatabaseConnection.FromSecretFile(
                Environment.GetEnvironmentVariable("DB_SERVER"),
                Environment.GetEnvironmentVariable("DB_NAME"),
                Environment.GetEnvironmentVariable("DB_USER"),
                Environment.GetEnvironmentVariable("DB_SA_PASSWORD_FILE"));

        var options = new DbContextOptionsBuilder<StoreContext>()
            .UseSqlServer(connection)
            .Options;

        return new StoreContext(options);
    }
}