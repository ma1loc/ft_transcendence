using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class ShopFollowConfiguration : IEntityTypeConfiguration<ShopFollow>
{
    public void Configure(EntityTypeBuilder<ShopFollow> builder)
    {
        builder.HasIndex(f => new { f.FollowerId, f.SellerId })
            .IsUnique();

        builder.HasOne(f => f.Follower)
            .WithMany()
            .HasForeignKey(f => f.FollowerId)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(f => f.Seller)
            .WithMany()
            .HasForeignKey(f => f.SellerId)
            .OnDelete(DeleteBehavior.NoAction);
    }
}