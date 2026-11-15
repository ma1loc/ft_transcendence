using API.DTOs;
using API.Extensions;
using Core.Entities;
using API.Services;
using API.RequestHelpers;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

public class ProductsController(
    IProductService productService,
    UserManager<AppUser> userManager) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<Pagination<Product>>> GetProducts(
        [FromQuery] ProductSpecParams productParams, CancellationToken cancellationToken) =>
        Ok(await productService.GetProductsAsync(productParams, cancellationToken));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Product>> GetProduct(int id, CancellationToken cancellationToken) =>
        Ok(await productService.GetProductAsync(id, cancellationToken));

    [Authorize]
    [HttpPost]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<Product>> CreateProduct(
        [FromForm] CreateProductDto request, CancellationToken cancellationToken)
    {
        var product = await productService.CreateAsync(
            request.ToInput(), userManager.GetUserId(User), cancellationToken);
        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
    }

    [Authorize]
    [HttpPut("{id:int}")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<Product>> UpdateProduct(
        int id, [FromForm] UpdateProductDto request, CancellationToken cancellationToken) =>
        Ok(await productService.UpdateAsync(
            id, request.ToInput(), userManager.GetUserId(User), cancellationToken));

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteProduct(int id, CancellationToken cancellationToken)
    {
        await productService.DeleteAsync(id, userManager.GetUserId(User), cancellationToken);
        return NoContent();
    }

    [HttpGet("brands")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetBrands(CancellationToken cancellationToken) =>
        Ok(await productService.GetBrandsAsync(cancellationToken));

    [HttpGet("types")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetTypes(CancellationToken cancellationToken) =>
        Ok(await productService.GetTypesAsync(cancellationToken));
}
