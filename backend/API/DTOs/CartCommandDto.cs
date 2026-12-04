using System.Text.Json.Serialization;

namespace API.DTOs;

[JsonNumberHandling(JsonNumberHandling.Strict)]
public sealed class CartCommandDto
{
    private int? deliveryMethodId;

    public string? Type { get; set; }

    [JsonRequired]
    public string? ExpectedRevision { get; set; }

    public int? ProductId { get; set; }
    public int? Amount { get; set; }
    public int? Quantity { get; set; }

    [JsonIgnore]
    public bool HasDeliveryMethodId { get; private set; }

    public int? DeliveryMethodId
    {
        get => deliveryMethodId;
        set
        {
            deliveryMethodId = value;
            HasDeliveryMethodId = true;
        }
    }
}
