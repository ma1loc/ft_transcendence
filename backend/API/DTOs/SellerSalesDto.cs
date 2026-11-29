using Core.Entities;

namespace API.DTOs;

public sealed record SellerSalesCountsDto(
    int Processing, int Shipped, int Delivered, int Cancelled, int All);

public sealed record SellerSaleListItemDto(
    int Id, int OrderId, DateTime CreatedAt, string BuyerName, int ItemCount,
    decimal Subtotal, string Status);

public sealed record SellerSalesPageDto(
    int Page, int PageSize, int TotalCount, SellerSalesCountsDto Counts,
    IReadOnlyList<SellerSaleListItemDto> Items);

public sealed record SellerSalesSummaryDto(
    int ToShip, int OnTheWay, decimal ThisMonthRevenue);

public sealed record SellerSaleItemDto(
    int? ProductId, string ProductName, string PictureUrl,
    decimal UnitPrice, int Quantity, decimal LineTotal);

public sealed record SellerSaleDetailsDto(
    int Id, int OrderId, DateTime PaidAt, string Status, string BuyerName,
    OrderAddress ShippingAddress, string? DeliveryMethodName,
    IReadOnlyList<SellerSaleItemDto> Items, decimal Subtotal,
    DateTime? ShippedAt, DateTime? DeliveredAt)
{
    public static SellerSaleDetailsDto FromEntity(SellerOrder sale) => new(
        sale.Id,
        sale.OrderId,
        // Order has OrderDate, not a separate PaidAt field yet.
        DateTime.SpecifyKind(sale.Order.OrderDate, DateTimeKind.Utc),
        sale.FulfillmentStatus.ToString(),
        sale.Order.ShippingAddress.FullName,
        sale.Order.ShippingAddress,
        sale.Order.DeliveryMethod?.ShortName,
        sale.OrderItems.OrderBy(i => i.Id)
            .Select(i => new SellerSaleItemDto(
                i.ProductId, i.ProductName, i.PictureUrl,
                i.UnitPrice, i.Quantity, i.UnitPrice * i.Quantity))
            .ToList(),
        sale.Subtotal,
        sale.ShippedAt is { } shipped
            ? DateTime.SpecifyKind(shipped, DateTimeKind.Utc) : null,
        sale.DeliveredAt is { } delivered
            ? DateTime.SpecifyKind(delivered, DateTimeKind.Utc) : null);
}
