using API.DTOs;
using Core.Entities;
using Core.Enums;
using Core.Interfaces;
using Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Stripe;

namespace API.Controllers;

// The seller sees ONLY their SellerOrder, never the buyer's full order total
// or items belonging to another merchant.
[ApiController]
[Authorize]
[Route("api/orders/sales")]
public sealed class SellerSalesController(
    StoreContext context,
    UserManager<AppUser> userManager,
    ISellerSalesService sellerSales,
    ILogger<SellerSalesController> logger) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<SellerSalesPageDto>> GetSales(
        [FromQuery] string? status = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        var sellerId = userManager.GetUserId(User);
        if (sellerId is null) return Unauthorized();

        page = Math.Clamp(page, 1, 100_000);
        pageSize = Math.Clamp(pageSize, 1, 50);

        FulfillmentStatus? filter = null;
        if (!string.IsNullOrWhiteSpace(status) &&
            !string.Equals(status, "all", StringComparison.OrdinalIgnoreCase))
        {
            if (!Enum.TryParse<FulfillmentStatus>(status, true, out var parsed) ||
                !Enum.IsDefined(parsed) ||
                !string.Equals(parsed.ToString(), status, StringComparison.OrdinalIgnoreCase))
                return BadRequest("Invalid sale status.");

            filter = parsed;
        }

        var allSales = VisibleSales(sellerId);
        var countsByStatus = await allSales
            .GroupBy(s => s.FulfillmentStatus)
            .Select(group => new { Status = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken);
        int Count(FulfillmentStatus state) =>
            countsByStatus.Where(x => x.Status == state).Sum(x => x.Count);
        var allCount = countsByStatus.Sum(x => x.Count);

        var filtered = filter is null
            ? allSales
            : allSales.Where(s => s.FulfillmentStatus == filter.Value);
        var totalCount = await filtered.CountAsync(cancellationToken);

        var pageItems = await filtered
            .OrderByDescending(s => s.Order.OrderDate)
            .ThenByDescending(s => s.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(s => new
            {
                s.Id,
                s.OrderId,
                s.Order.OrderDate,
                BuyerName = s.Order.ShippingAddress.FullName,
                ItemCount = s.OrderItems.Sum(i => i.Quantity),
                s.Subtotal,
                s.FulfillmentStatus
            })
            .ToListAsync(cancellationToken);

        return Ok(new SellerSalesPageDto(
            page,
            pageSize,
            totalCount,
            new SellerSalesCountsDto(
                Count(FulfillmentStatus.Processing),
                Count(FulfillmentStatus.Shipped),
                Count(FulfillmentStatus.Delivered),
                Count(FulfillmentStatus.Cancelled),
                allCount),
            pageItems.Select(s => new SellerSaleListItemDto(
                s.Id, s.OrderId,
                DateTime.SpecifyKind(s.OrderDate, DateTimeKind.Utc),
                s.BuyerName, s.ItemCount, s.Subtotal,
                s.FulfillmentStatus.ToString())).ToList()));
    }

    [HttpGet("summary")]
    public async Task<ActionResult<SellerSalesSummaryDto>> GetSummary(
        CancellationToken cancellationToken)
    {
        var sellerId = userManager.GetUserId(User);
        if (sellerId is null) return Unauthorized();

        var sales = VisibleSales(sellerId);
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        // A refunded order remains in the history but must not appear in the
        // active fulfillment summary.
        var activeSales = sales.Where(s => s.Order.Status == OrderStatus.Paid);
        var toShip = await activeSales.CountAsync(
            s => s.FulfillmentStatus == FulfillmentStatus.Processing, cancellationToken);
        var onTheWay = await activeSales.CountAsync(
            s => s.FulfillmentStatus == FulfillmentStatus.Shipped, cancellationToken);
        var thisMonthRevenue = await activeSales
            .Where(s => s.Order.OrderDate >= monthStart &&
                s.FulfillmentStatus != FulfillmentStatus.Cancelled)
            .SumAsync(s => (decimal?)s.Subtotal, cancellationToken) ?? 0m;

        return Ok(new SellerSalesSummaryDto(toShip, onTheWay, thisMonthRevenue));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SellerSaleDetailsDto>> GetSale(
        int id, CancellationToken cancellationToken)
    {
        var sellerId = userManager.GetUserId(User);
        if (sellerId is null) return Unauthorized();

        var sale = await LoadSaleAsync(id, sellerId, cancellationToken);
        return sale is null ? NotFound() : Ok(sale);
    }

    [HttpPost("{id:int}/ship")]
    public Task<ActionResult<SellerSaleDetailsDto>> Ship(
        int id, CancellationToken cancellationToken) =>
        ChangeAsync(id, sellerSales.ShipAsync, cancellationToken);

    [HttpPost("{id:int}/deliver")]
    public Task<ActionResult<SellerSaleDetailsDto>> Deliver(
        int id, CancellationToken cancellationToken) =>
        ChangeAsync(id, sellerSales.DeliverAsync, cancellationToken);

    [HttpPost("{id:int}/cancel")]
    public async Task<ActionResult<SellerSaleDetailsDto>> Cancel(
        int id, CancellationToken cancellationToken)
    {
        try
        {
            return await ChangeAsync(id, sellerSales.CancelAsync, cancellationToken);
        }
        catch (StripeException ex)
        {
            logger.LogWarning(ex, "Stripe failed to refund seller sale {SaleId}", id);
            return StatusCode(StatusCodes.Status502BadGateway,
                "The refund provider is temporarily unavailable.");
        }
    }

    private IQueryable<SellerOrder> VisibleSales(string sellerId) =>
        context.SellerOrders.AsNoTracking()
            // Refunded orders remain visible as historical, previously paid sales.
            .Where(s => s.SellerId == sellerId &&
                (s.Order.Status == OrderStatus.Paid ||
                 s.Order.Status == OrderStatus.Refunded));

    private async Task<SellerSaleDetailsDto?> LoadSaleAsync(
        int id, string sellerId, CancellationToken cancellationToken)
    {
        if (id <= 0) return null;

        var sale = await VisibleSales(sellerId)
            .Where(s => s.Id == id)
            .Include(s => s.Order).ThenInclude(o => o.DeliveryMethod)
            .Include(s => s.OrderItems)
            .AsSplitQuery()
            .SingleOrDefaultAsync(cancellationToken);
        return sale is null ? null : SellerSaleDetailsDto.FromEntity(sale);
    }

    private async Task<ActionResult<SellerSaleDetailsDto>> ChangeAsync(
        int id,
        Func<int, string, CancellationToken, Task<SellerSaleChangeResult>> change,
        CancellationToken cancellationToken)
    {
        var sellerId = userManager.GetUserId(User);
        if (sellerId is null) return Unauthorized();
        if (id <= 0) return NotFound();

        var outcome = await change(id, sellerId, cancellationToken);
        if (outcome.Status == SellerSaleChangeStatus.NotFound)
            return NotFound();
        if (outcome.Status == SellerSaleChangeStatus.InvalidState)
            return BadRequest(outcome.Message);
        if (outcome.Status == SellerSaleChangeStatus.RefundNotConfirmed)
            return Conflict(outcome.Message);
        if (outcome.Status == SellerSaleChangeStatus.ProviderUnavailable)
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                outcome.Message);

        var updated = await LoadSaleAsync(id, sellerId, cancellationToken);
        return updated is null ? NotFound() : Ok(updated);
    }
}
