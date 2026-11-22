using Core.Entities;

namespace API.DTOs;

public sealed record OrderItemReadDto(
    int Id,
    int? ProductId,
    string ProductName,
    string PictureUrl,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal);

public sealed record SellerOrderReadDto(
    int Id,
    string SellerId,
    string SellerName,
    string FulfillmentStatus,
    decimal Subtotal,
    IReadOnlyList<OrderItemReadDto> Items);

public sealed record OrderReadDto(
    int Id,
    DateTime OrderDate,
    string Status,
    string Currency,
    OrderAddress ShippingAddress,
    int? DeliveryMethodId,
    decimal Subtotal,
    decimal DeliveryFee,
    decimal Total,
    IReadOnlyList<SellerOrderReadDto> SellerOrders)
{
    public static OrderReadDto FromEntity(Order order) => new(
        order.Id,
        DateTime.SpecifyKind(order.OrderDate, DateTimeKind.Utc),
        order.Status.ToString(),
        order.Currency,
        order.ShippingAddress,
        order.DeliveryMethodId,
        order.Subtotal,
        order.DeliveryFee,
        order.Total,
        order.SellerOrders.OrderBy(so => so.Id)
            .Select(so => new SellerOrderReadDto(
                so.Id,
                so.SellerId,
                so.SellerName,
                so.FulfillmentStatus.ToString(),
                so.Subtotal,
                so.OrderItems.OrderBy(item => item.Id)
                    .Select(item => new OrderItemReadDto(
                        item.Id,
                        item.ProductId,
                        item.ProductName,
                        item.PictureUrl,
                        item.UnitPrice,
                        item.Quantity,
                        item.UnitPrice * item.Quantity
                    )).ToList()
            )).ToList());
}

public sealed record OrdersPageDto(
    int PageIndex,
    int PageSize,
    int TotalCount,
    IReadOnlyList<OrderReadDto> Items);
