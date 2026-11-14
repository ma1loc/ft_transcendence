namespace Core.Entities;

public class OrderItem : BaseEntity
{
    public int SellerOrderId { get; set; }

    public SellerOrder SellerOrder { get; set; } = null!;

    public int? ProductId { get; set; }

    public Product? Product { get; set; }

    public string ProductName { get; set; } = null!;

    public string PictureUrl { get; set; } = null!;

    public decimal UnitPrice { get; set; }

    public int Quantity { get; set; }
}