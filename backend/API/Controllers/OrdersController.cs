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
    IOrderCheckoutService checkout,
    UserManager<AppUser> userManager) : BaseApiController
{
    [HttpPost]
    public async Task<ActionResult<OrderReadDto>> CreateOrder(
        [FromBody] CheckoutOrderDto request,
        CancellationToken cancellationToken)
    {
        var buyerId = userManager.GetUserId(User);
        if (string.IsNullOrWhiteSpace(buyerId))
            return Unauthorized();

        var address = request.ShippingAddress;
        if (request.CheckoutId == Guid.Empty || address is null ||
            string.IsNullOrWhiteSpace(address.FullName) ||
            string.IsNullOrWhiteSpace(address.Line1) ||
            string.IsNullOrWhiteSpace(address.City) ||
            string.IsNullOrWhiteSpace(address.State) ||
            string.IsNullOrWhiteSpace(address.Country) ||
            string.IsNullOrWhiteSpace(address.PostalCode))
            return BadRequest("CheckoutId and a complete shipping address are required.");

        var snapshot = new OrderAddress
        {
            FullName = address.FullName.Trim(),
            Line1 = address.Line1.Trim(),
            Line2 = address.Line2?.Trim(),
            City = address.City.Trim(),
            State = address.State.Trim(),
            PostalCode = address.PostalCode.Trim(),
            Country = address.Country.Trim()
        };

        var result = await checkout.CreateAsync(
            buyerId, request.CheckoutId, snapshot, cancellationToken);

        if (result.Order is null)
        {
            if (result.Failure is null) return Problem("Order creation failed.");
            if (result.Failure.Contains("unavailable") ||
                result.Failure.Contains("out of stock") ||
                result.Failure.Contains("missing a seller"))
                return Conflict(result.Failure);
            return BadRequest(result.Failure);
        }

        var dto = OrderReadDto.FromEntity(result.Order);
        return result.Created
            ? CreatedAtAction(nameof(GetOrder), new { id = result.Order.Id }, dto)
            : Ok(dto);
    }

    [HttpGet]
    public async Task<ActionResult<OrdersPageDto>> GetOrders(
        [FromQuery] int pageIndex = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? status = null,
        CancellationToken cancellationToken = default)
    {
        var userId = userManager.GetUserId(User);
        if (string.IsNullOrWhiteSpace(userId))
            return Unauthorized();

        if (pageIndex < 1 || pageIndex > 100000 || pageSize < 1 || pageSize > 100)
            return BadRequest("pageIndex must be between 1 and 100000 and pageSize between 1 and 100.");

        if (status is not null && status is not ("" or "all" or "inProgress" or "delivered" or "cancelled"))
            return BadRequest("status must be all, inProgress, delivered or cancelled.");

        var result = await orders.GetForBuyerAsync(
            userId, pageIndex, pageSize, status, cancellationToken);

        return Ok(new OrdersPageDto(
            pageIndex,
            pageSize,
            result.TotalCount,
            result.Orders.Select(OrderReadDto.FromEntity).ToList()));
    }

    [HttpGet("counts")]
    public async Task<ActionResult<BuyerOrderCounts>> GetCounts(
        CancellationToken cancellationToken)
    {
        var buyerId = userManager.GetUserId(User);
        if (string.IsNullOrWhiteSpace(buyerId)) return Unauthorized();

        return Ok(await orders.GetCountsForBuyerAsync(buyerId, cancellationToken));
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
