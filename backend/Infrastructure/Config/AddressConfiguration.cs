using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class AddressConfiguration : IEntityTypeConfiguration<Address>
{
    public void Configure(EntityTypeBuilder<Address> builder)
    {
        builder.Property(address => address.FullName)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(address => address.Line1)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(address => address.Line2)
            .HasMaxLength(200);

        builder.Property(address => address.City)
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(address => address.State)
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(address => address.PostalCode)
            .HasMaxLength(30)
            .IsRequired();

        builder.Property(address => address.Country)
            .HasMaxLength(100)
            .IsRequired();
    }
}
