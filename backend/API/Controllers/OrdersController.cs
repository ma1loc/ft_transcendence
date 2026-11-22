using API.DTOs;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

// Read-only endpoints compatible with teammate A's Order/SellerOrder/OrderItem schema.
// Order creation is implemented by a separate, schema-compatible checkout PR.
[Authorize]
public class OrdersController(
    IOrderQueryService orders,
    UserManager<AppUser> userManager) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<OrdersPageDto>> GetOrders(
        [FromQuery] int pageIndex = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        var userId = userManager.GetUserId(User);
        if (string.IsNullOrWhiteSpace(userId))
            return Unauthorized();

        if (pageIndex < 1 || pageIndex > 100000 || pageSize < 1 || pageSize > 100)
            return BadRequest("pageIndex must be between 1 and 100000 and pageSize between 1 and 100.");

        var result = await orders.GetForBuyerAsync(
            userId, pageIndex, pageSize, cancellationToken);

        return Ok(new OrdersPageDto(
            pageIndex,
            pageSize,
            result.TotalCount,
            result.Orders.Select(OrderReadDto.FromEntity).ToList()));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderReadDto>> GetOrder(
        int id,
        CancellationToken cancellationToken = default)
    {
        var userId = userManager.GetUserId(User);
        if (string.IsNullOrWhiteSpace(userId))
            return Unauthorized();

        if (id <= 0)
            return NotFound();

        var order = await orders.GetByIdForBuyerAsync(
            id, userId, cancellationToken);

        // 404 does not leak whether a different buyer owns an order ID.
        return order is null ? NotFound() : Ok(OrderReadDto.FromEntity(order));
    }
}
