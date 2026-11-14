using Core.Enums;

namespace Core.Entities;

public class Order : BaseEntity
{
    public string BuyerId { get; set; } = null!;

    public AppUser Buyer { get; set; } = null!;

    public DateTime OrderDate { get; set; } = DateTime.UtcNow;

    public OrderStatus Status { get; set; } = OrderStatus.PendingPayment;

    public string Currency { get; set; } = "MAD";

    public decimal Subtotal { get; set; }

    public decimal DeliveryFee { get; set; }

    public decimal Total { get; set; }

    public string ShippingAddress { get; set; } = null!;

    public int? DeliveryMethodId { get; set; }

    public string? PaymentIntentId { get; set; }

    public ICollection<SellerOrder> SellerOrders { get; set; }
        = new List<SellerOrder>();
}