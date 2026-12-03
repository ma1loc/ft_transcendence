using API.DTOs;
using API.Hubs;
using Microsoft.AspNetCore.SignalR;
using API.RequestHelpers;
using Core.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Core.Interfaces;
using Core.Enums;
using Infrastructure.Data;
using Stripe;

namespace API.Controllers;

[Authorize(Roles = "Admin")]
public class AdminController(
    UserManager<AppUser> userManager,
    INotificationService notification,
    StoreContext store,
    IOrderPaymentService payments,
    IConfiguration configuration,
    ICacheService cache,
    IRealtimeEventSender realtime,
    IHubContext<RealtimeHub> hubContext,
    ILogger<AdminController> logger
) : BaseApiController
{
    [HttpGet("users")]
    public async Task<ActionResult<Pagination<AdminUserDto>>> GetUsers(
        [FromQuery] string? search = null,
        [FromQuery] int pageIndex = 1,
        [FromQuery] int pageSize = 10)
    {
        if (pageIndex < 1 || pageIndex > 100_000 || pageSize < 1 || pageSize > 50)
            return BadRequest("Invalid pagination parameters.");

        if (search is { Length: > 100 })
            return BadRequest("Search term cannot exceed 100 characters.");

        var query = userManager.Users.AsNoTracking().Where(u => !u.IsDeleted);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();

            query = query.Where(u =>
                (u.Email != null && u.Email.Contains(term)) ||
                (u.FirstName != null && u.FirstName.Contains(term)) ||
                (u.LastName != null && u.LastName.Contains(term)));
        }

        var count = await query.CountAsync();

        var users = await query
            .OrderBy(u => u.Email)
            .ThenBy(u => u.Id)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .Include(u => u.Avatar)
            .ToListAsync();

        var data = new List<AdminUserDto>();

        foreach (var user in users)
        {
            var roles = await userManager.GetRolesAsync(user);

            data.Add(new AdminUserDto(
                user.Id,
                user.FirstName,
                user.LastName,
                user.Email,
                roles.Contains("Admin") ? "Admin" : "User",
                user.Avatar?.Url
            ));
        }

        return Ok(new Pagination<AdminUserDto>(
            pageIndex, pageSize, count, data
        ));
    }

    [HttpPut("users/{id}/role")]
    public async Task<ActionResult> UpdateUserRole(
    string id,
    UpdateUserRoleDto dto)
    {
        if (string.IsNullOrWhiteSpace(id) || id.Length > 450)
            return BadRequest("Invalid user ID.");

        if (dto.Role is not ("Admin" or "User"))
            return BadRequest("Role must be Admin or User.");

        var user = await userManager.FindByIdAsync(id);

        if (user is null || user.IsDeleted)
            return NotFound("User not found.");

        if (user.Id == userManager.GetUserId(User))
            return Conflict("You cannot change your own role.");

        var isAdmin = await userManager.IsInRoleAsync(user, "Admin");

        // Prevent removing the final administrator.
        if (dto.Role == "User" && isAdmin)
        {
            var admins = await userManager.GetUsersInRoleAsync("Admin");

            if (admins.Count(u => !u.IsDeleted) <= 1)
                return Conflict("Cannot remove the last administrator.");
        }

        // Every account retains ordinary User permissions.
        if (!await userManager.IsInRoleAsync(user, "User"))
        {
            var result = await userManager.AddToRoleAsync(user, "User");

            if (!result.Succeeded)
                return BadRequest(result.Errors);
        }

        IdentityResult? roleResult = null;

        if (dto.Role == "Admin" && !isAdmin)
        {
            roleResult = await userManager.AddToRoleAsync(user, "Admin");
        }
        else if (dto.Role == "User" && isAdmin)
        {
            roleResult = await userManager.RemoveFromRoleAsync(user, "Admin");
        }

        if (roleResult is { Succeeded: false })
            return BadRequest(roleResult.Errors);

        if (roleResult is not null)
        {
            var stampResult = await userManager.UpdateSecurityStampAsync(user);

            if (!stampResult.Succeeded)
                throw new InvalidOperationException(
                    "Role changed, but security stamp update failed.");
        }
        
        await notification.CreateNotificationAsync(user.Id, NotificationType.RoleChanged, null, null);
        if (roleResult is not null)
        {
            // Demoted admins must stop receiving sensitive broadcasts on open sockets.
            if (dto.Role == "User" && isAdmin)
            {
                foreach (var connectionId in RealtimeHub.GetAdminConnections(user.Id))
                    await hubContext.Groups.RemoveFromGroupAsync(connectionId, "Admins");
            }
            await realtime.SendToUserAsync(user.Id, "RoleChanged", new { id = user.Id });
            await realtime.SendToGroupAsync("Admins", "UsersChanged", new { id = user.Id });
        }

        return NoContent();
    }

    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(string id)
    {
        if (string.IsNullOrWhiteSpace(id) || id.Length > 450)
            return BadRequest("Invalid user ID.");

        var currentUserId = userManager.GetUserId(User);

        // An administrator cannot delete their own account.
        if (string.Equals(id, currentUserId,
            StringComparison.OrdinalIgnoreCase))
            return Conflict("You cannot delete your own account.");

        var user = await userManager.FindByIdAsync(id);

        if (user is null || user.IsDeleted)
            return NotFound("User not found.");

        // Require demotion before deleting another administrator.
        if (await userManager.IsInRoleAsync(user, "Admin"))
            return Conflict("Demote this administrator before deletion.");

        // Soft deletion preserves avatar, orders, products and foreign keys.
        user.IsDeleted = true;
        var result = await userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
                ModelState.AddModelError(error.Code, error.Description);

            return ValidationProblem();
        }
        // Invalidate old cookies and refresh tokens as well as marking the user deleted.
        var stampResult = await userManager.UpdateSecurityStampAsync(user);
        if (!stampResult.Succeeded)
            throw new InvalidOperationException("User was soft-deleted, but its security stamp could not be rotated.");

        // A soft-deleted seller must disappear from cached public listings.
        try { await cache.IncrementAsync("products:cache-version"); }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Product cache invalidation failed after deleting user {UserId}", id);
        }

        // Existing SignalR sockets do not run the HTTP session middleware again.
        try { await hubContext.Clients.User(id).SendAsync(
            "ForceLogout", cancellationToken: HttpContext.RequestAborted); }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not notify deleted user {UserId} to log out", id);
        }

        await notification.CreateNotificationAsync(currentUserId!, NotificationType.UserDeleted, null, null);

        // delete all ShopFollow records where the user is either a follower or a seller
        await store.ShopFollows
        .Where(f => f.FollowerId == id || f.SellerId == id)
        .ExecuteDeleteAsync();

await store.SaveChangesAsync();
        await realtime.SendToAllAsync("SellerDeleted", new { id });
        await realtime.SendToGroupAsync("Admins", "UsersChanged", new { id });
        return NoContent();
    }

    // Buyers never see other buyers' orders; these endpoints are Admin-only.
    [HttpGet("orders")]
    public async Task<ActionResult<Pagination<AdminOrderListItemDto>>> GetOrders(
        [FromQuery] string? status = null,
        [FromQuery] int pageIndex = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        if (pageIndex < 1 || pageIndex > 100_000 || pageSize < 1 || pageSize > 50)
            return BadRequest("Invalid pagination parameters.");

        var orders = store.Orders.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(status))
        {
            if (!Enum.TryParse<OrderStatus>(status, true, out var parsedStatus) ||
                !Enum.IsDefined(parsedStatus) ||
                !string.Equals(parsedStatus.ToString(), status, StringComparison.OrdinalIgnoreCase))
                return BadRequest("Invalid order status.");

            orders = orders.Where(o => o.Status == parsedStatus);
        }

        var count = await orders.CountAsync(cancellationToken);
        var page = await orders
            .OrderByDescending(o => o.OrderDate)
            .ThenByDescending(o => o.Id)
            .Skip((pageIndex - 1) * pageSize)
            .Take(pageSize)
            .Select(o => new
            {
                o.Id, o.OrderDate, o.Total, o.Status,
                BuyerEmail = o.Buyer.Email
            })
            .ToListAsync(cancellationToken);

        return Ok(new Pagination<AdminOrderListItemDto>(
            pageIndex, pageSize, count,
            page.Select(o => new AdminOrderListItemDto(
                o.Id, o.BuyerEmail, o.OrderDate, o.Total, o.Status.ToString())).ToList()));
    }

    [HttpGet("orders/{id:int}")]
    public async Task<ActionResult<AdminOrderDetailsDto>> GetOrder(
        int id, CancellationToken cancellationToken)
    {
        var order = await store.Orders.AsNoTracking()
            .Where(o => o.Id == id)
            .Include(o => o.Buyer)
            .Include(o => o.SellerOrders)
                .ThenInclude(so => so.OrderItems)
            .AsSplitQuery()
            .SingleOrDefaultAsync(cancellationToken);

        if (order is null) return NotFound();
        return Ok(new AdminOrderDetailsDto(
            order.Buyer.Email, OrderReadDto.FromEntity(order)));
    }

    [HttpPost("orders/{id:int}/refund")]
    public async Task<ActionResult<PaymentRefundResult>> RefundOrder(
        int id, CancellationToken cancellationToken)
    {
        if (id <= 0) return BadRequest("Invalid order ID.");

        var status = await store.Orders.AsNoTracking()
            .Where(o => o.Id == id)
            .Select(o => (OrderStatus?)o.Status)
            .SingleOrDefaultAsync(cancellationToken);

        if (status is null) return NotFound();
        if (status != OrderStatus.Paid)
            return Conflict("Only paid orders can be refunded.");

        if (string.IsNullOrWhiteSpace(configuration["Stripe:SecretKey"]))
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                "Payments are temporarily unavailable.");

        try
        {
            var refund = await payments.RefundAsync(id, cancellationToken);
            return refund is null ? NotFound() : Ok(refund);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(ex.Message);
        }
        catch (StripeException)
        {
            return StatusCode(StatusCodes.Status502BadGateway,
                "Payment provider unavailable.");
        }
    }

}
