namespace API.DTOs;

public sealed record AddCartItemDto(int ProductId, int Amount = 1);

public sealed record SetCartItemQuantityDto(int Quantity);

public sealed record SetDeliveryMethodDto(int? DeliveryMethodId);
