using Core.Enums;

namespace Core.Entities;

public class Order : BaseEntity
{
    public string BuyerId { get; set; } = null!;

    public AppUser Buyer { get; set; } = null!;

    public DateTime OrderDate { get; set; } = DateTime.UtcNow;

    public OrderStatus Status { get; set; } = OrderStatus.PendingPayment;

    public string Currency { get; set; } = "USD";

    public decimal Subtotal { get; set; }

    public decimal DeliveryFee { get; set; }

    public decimal Total { get; set; }

    public required OrderAddress ShippingAddress { get; set; }

    public int? DeliveryMethodId { get; set; }

    public DeliveryMethod? DeliveryMethod { get; set; }

    public string? PaymentIntentId { get; set; }

    // Null denotes a checkout created before the safe Stripe retry scheme.
    // Existing orders with no saved PaymentIntent need manual reconciliation.
    public int? PaymentKeyVersion { get; set; }

    // Committed before calling Stripe; a stale unresolved attempt must not
    // recreate an intent once Stripe's idempotency-key retention expires.
    public DateTime? PaymentAttemptStartedAtUtc { get; set; }

    public DateTime? FullRefundAttemptStartedAtUtc { get; set; }

    public ICollection<SellerOrder> SellerOrders { get; set; }
        = new List<SellerOrder>();
    
    public Guid CheckoutId { get; set; }
}
