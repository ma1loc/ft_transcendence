using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Infrastructure;

public sealed class StoreContextFactory : IDesignTimeDbContextFactory<StoreContext>
{
    public StoreContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<StoreContext>();
        var connection = Environment.GetEnvironmentVariable("DESIGN_TIME_CONNECTION")
            ?? Environment.GetEnvironmentVariable("ConnectionStrings__Default")
            ?? DatabaseConnection.FromSecretFile(
                Environment.GetEnvironmentVariable("DB_SERVER"),
                Environment.GetEnvironmentVariable("DB_NAME"),
                Environment.GetEnvironmentVariable("DB_USER"),
                Environment.GetEnvironmentVariable("DB_SA_PASSWORD_FILE") ?? "/run/secrets/db_sa_password",
                Environment.GetEnvironmentVariable("CONNECT_TIME_OUT"));
        optionsBuilder.UseSqlServer(connection);

        return new StoreContext(optionsBuilder.Options);
    }

}
