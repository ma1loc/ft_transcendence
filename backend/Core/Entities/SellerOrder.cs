using Core.Enums;

namespace Core.Entities;

public class SellerOrder : BaseEntity
{
    public int OrderId { get; set; }

    public Order Order { get; set; } = null!;

    public string SellerId { get; set; } = null!;

    public AppUser Seller { get; set; } = null!;

    public string SellerName { get; set; } = null!;

    public decimal Subtotal { get; set; }

    public FulfillmentStatus FulfillmentStatus { get; set; }
        = FulfillmentStatus.Pending;

    public ICollection<OrderItem> OrderItems { get; set; }
        = new List<OrderItem>();
}