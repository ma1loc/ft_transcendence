using API.DTOs;
using Core.Interfaces;
using API.RequestHelpers;
using Core.Specifications;
using System.Security.Claims;
using Core.Entities;
using Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;

namespace API.Controllers;

[Authorize]
public class FollowsController(
    StoreContext store,
    UserManager<AppUser> userManager,
    IRealtimeEventSender realtime) : BaseApiController
{

    // The shops this user follows. Project only safe public profile fields.
    [HttpGet]
    public async Task<ActionResult<Pagination<FollowedShopDto>>> GetFollowing(
        [FromQuery] FollowSpecParams p,
        CancellationToken cancellationToken)
    {
        var userId = userManager.GetUserId(User);
        if (string.IsNullOrWhiteSpace(userId)) return Unauthorized();

        var query = store.ShopFollows.AsNoTracking()
            .Where(f => f.FollowerId == userId && !f.Seller.IsDeleted);
        var count = await query.CountAsync(cancellationToken);
        var page = await query
            .OrderByDescending(f => f.CreatedAt)
            .ThenByDescending(f => f.Id)
            .Skip((p.PageIndex - 1) * p.PageSize)
            .Take(p.PageSize)
            .Select(f => new
            {
                f.SellerId,
                f.Seller.FirstName,
                f.Seller.LastName,
                AvatarUrl = f.Seller.Avatar == null ? null : f.Seller.Avatar.Url
            })
            .ToListAsync(cancellationToken);

        var data = page.Select(s => new FollowedShopDto(
            s.SellerId,
            DisplayName(s.FirstName, s.LastName),
            s.AvatarUrl)).ToList();

        return Ok(new Pagination<FollowedShopDto>(
            p.PageIndex, p.PageSize, count, data));
    }

    // People following this user's shop; do not expose deleted users.
    [HttpGet("followers")]
    public async Task<ActionResult<Pagination<FollowerDto>>> GetFollowers(
        [FromQuery] FollowSpecParams p,
        CancellationToken cancellationToken)
    {
        var userId = userManager.GetUserId(User);
        if (string.IsNullOrWhiteSpace(userId)) return Unauthorized();

        var query = store.ShopFollows.AsNoTracking()
            .Where(f => f.SellerId == userId && !f.Follower.IsDeleted);
        var count = await query.CountAsync(cancellationToken);
        var page = await query
            .OrderByDescending(f => f.CreatedAt)
            .ThenByDescending(f => f.Id)
            .Skip((p.PageIndex - 1) * p.PageSize)
            .Take(p.PageSize)
            .Select(f => new
            {
                Id = f.FollowerId,
                f.Follower.FirstName,
                f.Follower.LastName,
                AvatarUrl = f.Follower.Avatar == null ? null : f.Follower.Avatar.Url
            })
            .ToListAsync(cancellationToken);

        var data = page.Select(f => new FollowerDto(
            f.Id, DisplayName(f.FirstName, f.LastName), f.AvatarUrl)).ToList();
        return Ok(new Pagination<FollowerDto>(
            p.PageIndex, p.PageSize, count, data));
    }

    private static string DisplayName(string? firstName, string? lastName)
    {
        var name = string.Join(" ", new[] { firstName, lastName }
            .Where(part => !string.IsNullOrWhiteSpace(part))
            .Select(part => part!.Trim()));
        return name.Length == 0 ? "Seller" : name;
    }

    [HttpPost("{sellerId}")]
    public async Task<ActionResult> Follow(string sellerId)
    {
        var followerId = userManager.GetUserId(User);

        if (followerId == sellerId)
            return BadRequest("You cannot follow yourself.");

        var sellerExists = await userManager.Users
            .AnyAsync(u => u.Id == sellerId && !u.IsDeleted);

        if (!sellerExists)
            return NotFound("Seller not found.");

        var alreadyFollowing = await store.ShopFollows
            .AnyAsync(f =>
                f.FollowerId == followerId &&
                f.SellerId == sellerId);

        if (alreadyFollowing)
            return BadRequest("You already follow this seller.");

        var follow = new ShopFollow
        {
            FollowerId = followerId!,
            SellerId = sellerId,
            CreatedAt = DateTime.UtcNow
        };

        store.ShopFollows.Add(follow);
        await store.SaveChangesAsync();
        await realtime.SendToGroupAsync("seller-" + sellerId, "SellerUpdated", new { id = sellerId });

        return NoContent();
    }

    [HttpDelete("{sellerId}")]
    public async Task<ActionResult> Unfollow(string sellerId)
    {
        var followerId = userManager.GetUserId(User);

        var follow = await store.ShopFollows
            .FirstOrDefaultAsync(f =>
                f.FollowerId == followerId &&
                f.SellerId == sellerId);

        if (follow == null)
            return NotFound("Follow not found.");

        store.ShopFollows.Remove(follow);
        await store.SaveChangesAsync();
        await realtime.SendToGroupAsync("seller-" + sellerId, "SellerUpdated", new { id = sellerId });

        return NoContent();
    }
}