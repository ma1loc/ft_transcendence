
using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class CartUpdateDto
{
    [Required, MaxLength(50)]
    public List<CartItemUpdateDto> Items { get; set; } = [];

    [Range(1, int.MaxValue)]
    public int? DeliveryMethodId { get; set; }
}

public class CartItemUpdateDto
{
    [Range(1, int.MaxValue)]
    public int ProductId { get; set; }

    [Range(1, 99)]
    public int Quantity { get; set; }
}
