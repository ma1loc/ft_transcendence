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
    UserManager<AppUser> userManager,
    IProductImportExportService importExportService) : BaseApiController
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

    [Authorize]
    [HttpGet("export")]
    public async Task<IActionResult> ExportProducts(
        [FromQuery] string format = "csv",
        CancellationToken cancellationToken = default)
    {
        var userId = userManager.GetUserId(User);

        if (string.IsNullOrWhiteSpace(userId))
            return Unauthorized();

        var zipStream = await importExportService.ExportAsync(
            userId,
            format,
            cancellationToken);

        return File(
            zipStream,
            "application/zip",
            "products-export.zip");
    }

    [Authorize]
    [HttpPost("import")]
    [Consumes("multipart/form-data")]
    // Allow multipart headers in addition to the 100 MiB ZIP file.
    [RequestSizeLimit(101 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 100 * 1024 * 1024)]
    public async Task<IActionResult> ImportProducts(
        [FromForm] ProductImportFileDto request,
        CancellationToken cancellationToken)
    {
        if (request.File == null || request.File.Length == 0)
            return BadRequest("A ZIP file is required.");

        if (!request.File.FileName.EndsWith(
            ".zip",
            StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest("Only ZIP files are accepted.");
        }

        var userId = userManager.GetUserId(User);

        if (string.IsNullOrWhiteSpace(userId))
            return Unauthorized();

        await using var stream = request.File.OpenReadStream();

        var importedCount = await importExportService.ImportAsync(
            stream,
            userId,
            cancellationToken);

        return Ok(new
        {
            message = "Products imported successfully.",
            importedCount
        });
    }

    [HttpGet("brands")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetBrands(CancellationToken cancellationToken) =>
        Ok(await productService.GetBrandsAsync(cancellationToken));

    [HttpGet("types")]
    public async Task<ActionResult<IReadOnlyList<string>>> GetTypes(CancellationToken cancellationToken) =>
        Ok(await productService.GetTypesAsync(cancellationToken));
}
