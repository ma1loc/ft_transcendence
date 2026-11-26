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
    UserManager<AppUser> userManager) : BaseApiController
{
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

        return NoContent();
    }
}