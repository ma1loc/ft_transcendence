using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public sealed class CheckoutOrderDto
{
    [Required]
    public Guid CheckoutId { get; set; }

    [Required]
    public ShippingAddressInput? ShippingAddress { get; set; }
}

// Snapshotted and never changed when the account profile is edited.
public sealed class ShippingAddressInput
{
    [Required, MaxLength(200)]
    public string FullName { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Line1 { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Line2 { get; set; }

    [Required, MaxLength(100)]
    public string City { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string State { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string PostalCode { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Country { get; set; } = string.Empty;
}
