using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public sealed class StripeProcessedEventConfiguration : IEntityTypeConfiguration<StripeProcessedEvent>
{
    public void Configure(EntityTypeBuilder<StripeProcessedEvent> builder)
    {
        builder.ToTable("StripeProcessedEvents");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasMaxLength(255).IsRequired();
        builder.Property(x => x.ProcessedAtUtc).IsRequired();
    }
}
