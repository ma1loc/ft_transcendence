using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Name).IsRequired().HasMaxLength(100);
        builder.Property(p => p.Description).HasMaxLength(500);
        builder.Property(p => p.Type).IsRequired().HasMaxLength(Product.MaxTypeLength);
        builder.Property(p => p.Brand).IsRequired().HasMaxLength(Product.MaxBrandLength);
        builder.Property(p => p.Price).HasColumnType("decimal(18,2)");
        // Repository consumers such as the cart also require the image metadata.
        builder.Navigation(p => p.Images).AutoInclude();

        builder.HasIndex(p => p.OwnerId);

        builder.HasOne(p => p.Owner)
            .WithMany()
            .HasForeignKey(p => p.OwnerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.ToTable(t =>
        {
            t.HasCheckConstraint(
                "CK_Products_Price",
                "[Price] >= 0");

            t.HasCheckConstraint(
                "CK_Products_QuantityInStock",
                "[QuantityInStock] >= 0");
        });
    }
}
