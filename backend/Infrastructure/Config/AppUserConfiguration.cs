using Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Config;

public class AppUserConfiguration : IEntityTypeConfiguration<AppUser>
{
    public void Configure(EntityTypeBuilder<AppUser> builder)
    {
        builder.Property(user => user.FirstName)
            .HasMaxLength(AppUser.MaxNameLength);

        builder.Property(user => user.LastName)
            .HasMaxLength(AppUser.MaxNameLength);

        builder.Property(user => user.IsDeleted)
            .HasDefaultValue(false);

        builder.HasOne(user => user.Avatar)
            .WithMany()
            .HasForeignKey(user => user.AvatarImageId)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
