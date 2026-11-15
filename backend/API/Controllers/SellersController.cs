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
    // Public seller profiles are available only for users with listings.
    // Do not expose registered buyers who have never listed a product.
    [HttpGet("{id}")]
    public async Task<ActionResult<PublicSellerDto>> GetSeller(
        string id,
        CancellationToken cancellationToken)
    {
        var productCount = await store.Products
            .CountAsync(p => p.OwnerId == id, cancellationToken);

        if (productCount == 0)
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
