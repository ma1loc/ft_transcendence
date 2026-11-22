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
    // A user may view their own profile even before listing their first product.
    // Zero-product profiles remain hidden from other visitors.
    [HttpGet("{id}")]
    public async Task<ActionResult<PublicSellerDto>> GetSeller(
        string id,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(id) || id.Length > 450)
            return BadRequest("Invalid seller ID.");

        var productCount = await store.Products
            .CountAsync(p => p.OwnerId == id, cancellationToken);

        var viewerId = userManager.GetUserId(User);
        if (productCount == 0 && viewerId != id)
            return NotFound();

        var user = await userManager.FindByIdAsync(id);
        if (user is null)
            return NotFound();

        var displayName = $"{user.FirstName} {user.LastName}".Trim();

        if (string.IsNullOrWhiteSpace(displayName))
            displayName = "Seller";

        return Ok(new PublicSellerDto(user.Id, displayName, productCount));
    }
}
