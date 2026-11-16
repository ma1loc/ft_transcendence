using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class DeliveryMethodConfiguration : IEntityTypeConfiguration<DeliveryMethod>
{
    public void Configure(EntityTypeBuilder<DeliveryMethod> builder)
    {
        builder.Property(d => d.Price)
            .HasPrecision(18, 2);

        builder.ToTable(t =>
        {
            t.HasCheckConstraint(
                "CK_DeliveryMethods_Price",
                "[Price] >= 0");
        });
    }
}
