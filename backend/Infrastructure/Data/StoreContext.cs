using Core.Entities;
using Infrastructure.Config;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

public class StoreContext(DbContextOptions<StoreContext> options)
    : IdentityDbContext<AppUser>(options)
{
    public DbSet<Product> Products { get; set; }
    public DbSet<Image> Images { get; set; }

    public DbSet<Address> Addresses { get; set; }
    public DbSet<ApiKey> Apikeys { get; set; }
    public DbSet<DeliveryMethod> DeliveryMethods { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<SellerOrder> SellerOrders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<StripeProcessedEvent> StripeProcessedEvents { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<ShopFollow> ShopFollows { get; set; }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(ProductConfiguration).Assembly);
    }
}
