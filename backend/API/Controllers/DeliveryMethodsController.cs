using Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers;

public sealed record DeliveryMethodDto(
    int Id,
    string ShortName,
    string Description,
    string DeliveryTime,
    decimal Price);

[ApiController]
[Route("api/delivery-methods")]
[AllowAnonymous]
public sealed class DeliveryMethodsController(StoreContext store) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<DeliveryMethodDto>>> GetDeliveryMethods(
        CancellationToken cancellationToken)
    {
        var methods = await store.DeliveryMethods
            .AsNoTracking()
            .OrderByDescending(method => method.Price)
            .ThenBy(method => method.Id)
            .Select(method => new DeliveryMethodDto(
                method.Id,
                method.ShortName,
                method.Description,
                method.DeliveryTime,
                method.Price))
            .ToListAsync(cancellationToken);

        return Ok(methods);
    }
}
