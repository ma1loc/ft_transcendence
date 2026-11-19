using Core.Entities;
using Core.Models;
using Core.Specifications;
using API.RequestHelpers;

namespace API.Services;

public interface IProductService
{
    Task<Pagination<Product>> GetProductsAsync(ProductSpecParams parameters, CancellationToken cancellationToken = default);
    Task<Product> GetProductAsync(int id, CancellationToken cancellationToken = default);
    Task<Product> CreateAsync(ProductInput input, string? userId, CancellationToken cancellationToken = default);
    Task<Product> UpdateAsync(int id, ProductInput input, string? userId, CancellationToken cancellationToken = default);
    Task DeleteAsync(int id, string? userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<string>> GetBrandsAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<string>> GetTypesAsync(CancellationToken cancellationToken = default);
}
