using System;
using Core.Entities;

namespace API.DTOs;

public sealed record AdminOrderListItemDto(
    int OrderId, string? BuyerEmail, DateTime CreatedAt,
    decimal Total, string Status);

public sealed record AdminOrderDetailsDto(
    string? BuyerEmail, OrderReadDto Order);
