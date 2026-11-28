using API.DTOs;
using Core.Entities;
using Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

public sealed class SellersController(
    UserManager<AppUser> userManager,
    StoreContext store) : BaseApiController
{
    // Public seller profiles are visible even with no products; deleted users are hidden.
    [HttpGet("{id}")]
    public async Task<ActionResult<PublicSellerDto>> GetSeller(
        string id,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(id) || id.Length > 450)
            return BadRequest("Invalid seller ID.");
            
        var user = await userManager.Users.Include(u => u.Avatar)
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        if (user is null || user.IsDeleted)
            return NotFound();

       var productCount = await store.Products
        .CountAsync(p => p.OwnerId == id, cancellationToken);

        var followerCount = await store.ShopFollows
            .CountAsync(f => f.SellerId == id, cancellationToken);
    
        var currentUserId = userManager.GetUserId(User);
    
        var isFollowing = !string.IsNullOrEmpty(currentUserId) &&
            await store.ShopFollows.AnyAsync(f =>
                f.FollowerId == currentUserId &&
                f.SellerId == id, cancellationToken);
    
        var displayName = $"{user.FirstName} {user.LastName}".Trim();
        if (displayName.Length == 0) displayName = "Seller";

        var result = new PublicSellerDto(
            user.Id,
            displayName,
            productCount,
            followerCount,
            isFollowing,
            user.Avatar?.Url
        );
        return Ok(result);
    }
}
