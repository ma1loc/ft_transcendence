namespace Core.Entities;
public class ShopFollow : BaseEntity
{
    public string FollowerId { get; set; } = "";
    public AppUser Follower { get; set; } = null!;

    public string SellerId { get; set; } = "";
    public AppUser Seller { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}