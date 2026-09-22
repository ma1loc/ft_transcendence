using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Infrastructure;

public sealed class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
        optionsBuilder.UseSqlServer(
            Environment.GetEnvironmentVariable("DESIGN_TIME_CONNECTION")
            ?? "Server=localhost,1433;Database=Ecommerce;User Id=sa;Password=LocalDevelopmentOnly!123;Encrypt=True;TrustServerCertificate=True");

        return new AppDbContext(optionsBuilder.Options);
    }
}