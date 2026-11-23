using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Data.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.HasKey(o => o.Id);

        builder.Property(o => o.BuyerId)
            .IsRequired();

        builder.Property(o => o.OrderDate)
            .IsRequired();

        builder.Property(o => o.Status)
            .IsRequired();

        builder.Property(o => o.Currency)
            .HasMaxLength(3)
            .IsRequired();

        builder.Property(o => o.Subtotal)
            .HasPrecision(18, 2);

        builder.Property(o => o.DeliveryFee)
            .HasPrecision(18, 2);

        builder.Property(o => o.Total)
            .HasPrecision(18, 2);


        builder.Property(o => o.PaymentIntentId)
            .HasMaxLength(255);

        // One buyer can have many orders.
        builder.HasOne(o => o.Buyer)
            .WithMany()
            .HasForeignKey(o => o.BuyerId)
            .OnDelete(DeleteBehavior.Restrict);

        // One order can have many seller orders.
        builder.HasMany(o => o.SellerOrders)
            .WithOne(so => so.Order)
            .HasForeignKey(so => so.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        // Optional delivery method reference. If deleted, preserve historical order.
        builder.HasOne(o => o.DeliveryMethod)
            .WithMany()
            .HasForeignKey(o => o.DeliveryMethodId)
            .OnDelete(DeleteBehavior.SetNull);

        // A Stripe PaymentIntent can belong to only one order.
        builder.HasIndex(o => o.PaymentIntentId)
            .IsUnique()
            .HasFilter("[PaymentIntentId] IS NOT NULL");

        // Monetary values cannot be negative.
        builder.ToTable(t =>
        {
            t.HasCheckConstraint(
                "CK_Orders_Subtotal",
                "[Subtotal] >= 0");

            t.HasCheckConstraint(
                "CK_Orders_DeliveryFee",
                "[DeliveryFee] >= 0");

            t.HasCheckConstraint(
                "CK_Orders_Total",
                "[Total] >= 0");
        });

        builder.HasIndex(o => new { o.BuyerId, o.CheckoutId })
                .IsUnique();
        
        builder.OwnsOne(o => o.ShippingAddress, address =>
        {
            address.Property(a => a.FullName).HasMaxLength(200).IsRequired();
            address.Property(a => a.Line1).HasMaxLength(200).IsRequired();
            address.Property(a => a.Line2).HasMaxLength(200);
            address.Property(a => a.City).HasMaxLength(100).IsRequired();
            address.Property(a => a.State).HasMaxLength(100).IsRequired();
            address.Property(a => a.PostalCode).HasMaxLength(30).IsRequired();
            address.Property(a => a.Country).HasMaxLength(100).IsRequired();
        });

        builder.Property(o => o.DeliveryFee)
    .HasColumnType("decimal(18,2)");
    
    builder.Property(o => o.PaymentIntentId)
        .IsRequired(false);
    }
}