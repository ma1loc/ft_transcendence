using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class ApiKeyConfiguration : IEntityTypeConfiguration<ApiKey>
{
    public void Configure(EntityTypeBuilder<ApiKey> builder)
    {
        builder.HasIndex(key => key.KeyHash).IsUnique();

        builder.Property(key => key.Name)
            .HasMaxLength(40)
            .IsRequired();

        builder.Property(key => key.CreatedAt)
            .IsRequired();

        builder.Property(key => key.LastUsedAt)
            .HasColumnType("datetime2");

        builder.HasOne(key => key.User)
            .WithMany(user => user.ApiKeys)
            .HasForeignKey(key => key.UserId);
    }
}