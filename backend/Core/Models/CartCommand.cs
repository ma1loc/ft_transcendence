namespace Core.Models;

public sealed record CartCommand(
    string? Type,
    string? ExpectedRevision,
    int? ProductId,
    int? Amount,
    int? Quantity,
    bool HasDeliveryMethodId,
    int? DeliveryMethodId);
