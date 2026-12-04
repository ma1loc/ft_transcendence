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

    // UTC timestamps are set on the corresponding seller fulfillment transitions.
    public DateTime? ShippedAt { get; set; }

    public DateTime? DeliveredAt { get; set; }

    // Durable start marker, saved before calling Stripe for a seller refund.
    public DateTime? RefundAttemptStartedAtUtc { get; set; }

    public ICollection<OrderItem> OrderItems { get; set; }
        = new List<OrderItem>();
}