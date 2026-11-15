using Core.Entities;
using API.Services;
using API.RequestHelpers;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/integrations/products")]
[Authorize(AuthenticationSchemes = API.Authentication.ApiKeyAuthenticationHandler.SchemeName)]
public class IntegrationProductsController(IProductService productService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<Pagination<Product>>> GetProducts(
        [FromQuery] ProductSpecParams productParams, CancellationToken cancellationToken) =>
        Ok(await productService.GetProductsAsync(productParams, cancellationToken));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Product>> GetProduct(int id, CancellationToken cancellationToken) =>
        Ok(await productService.GetProductAsync(id, cancellationToken));

    [HttpGet("brands")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetBrands(CancellationToken cancellationToken) =>
        Ok(await productService.GetBrandsAsync(cancellationToken));

    [HttpGet("types")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetTypes(CancellationToken cancellationToken) =>
        Ok(await productService.GetTypesAsync(cancellationToken));
}
