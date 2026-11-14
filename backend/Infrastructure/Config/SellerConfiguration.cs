using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class SellerOrderConfiguration
    : IEntityTypeConfiguration<SellerOrder>
{
    public void Configure(EntityTypeBuilder<SellerOrder> builder)
    {
        builder.HasKey(so => so.Id);

        builder.Property(so => so.SellerId)
            .IsRequired();

        builder.Property(so => so.SellerName)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(so => so.Subtotal)
            .HasPrecision(18, 2);

        builder.Property(so => so.FulfillmentStatus)
            .IsRequired();

        // One seller can have many seller orders.
        builder.HasOne(so => so.Seller)
            .WithMany()
            .HasForeignKey(so => so.SellerId)
            .OnDelete(DeleteBehavior.Restrict);

        // A seller should have only one SellerOrder per Order.
        builder.HasIndex(so => new { so.OrderId, so.SellerId })
            .IsUnique();

        builder.ToTable(t =>
        {
            t.HasCheckConstraint(
                "CK_SellerOrders_Subtotal",
                "[Subtotal] >= 0");
        });
    }
}