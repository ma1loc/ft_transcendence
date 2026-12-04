using System.ComponentModel.DataAnnotations;
using System.Security.Authentication;
using Core.Entities;
using Core.Enums;
using Core.Exceptions;
using Core.Interfaces;
using Core.Models;
using Core.Specifications;
using API.Extensions;
using API.RequestHelpers;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace API.Services;

public class ProductService(
    IGenericRepository<Product> repository,
    IGenericRepository<Image> imageRepository,
    IImageService imageService,
    ICacheService cache,
    INotificationService notification,
    IRealtimeEventSender events,
    StoreContext store) : IProductService
{    
    public async Task<Pagination<Product>> GetProductsAsync(ProductSpecParams parameters,
        CancellationToken cancellationToken = default)
    {
        var version = await cache.GetProductCacheVersionAsync();
        var key = ProductCacheExtensions.GetProductListCacheKey(version, parameters);
        var cached = await cache.GetAsync<Pagination<Product>>(key);
        if (cached != null)
            return cached;

        var specification = new ProductSpecification(parameters);
        var products = await repository.ListAsync(specification);
        var count = await repository.CountAsync(specification);
        foreach (var product in products)
            OrderImages(product);
        var result = new Pagination<Product>(parameters.PageIndex, parameters.PageSize, count, products);
        await cache.SetAsync(key, result, ProductCacheExtensions.CacheDuration);
        return result;
    }

    public async Task<Product> GetProductAsync(int id, CancellationToken cancellationToken = default)
    {
        var version = await cache.GetProductCacheVersionAsync();
        var key = ProductCacheExtensions.GetProductItemCacheKey(version, id);
        var cached = await cache.GetAsync<Product>(key);
        if (cached != null)
            return cached;
        var product = await FindProductAsync(id);
        await cache.SetAsync(key, product, ProductCacheExtensions.CacheDuration);
        return product;
    }

    public async Task<Product> CreateAsync(ProductInput input, string? userId,
        CancellationToken cancellationToken = default)
    {
        var ownerId = RequireUser(userId);
        Validate(input, 0);
        if (input.RemoveImageIds.Count > 0 || input.ImageOrder.Count > 0)
            throw new ValidationException("Existing image IDs can only be supplied when updating a product.");

        var product = new Product
        {
            Name = input.Name.Trim(), Description = input.Description.Trim(),
            Type = input.Type.Trim(), Brand = input.Brand.Trim(), OwnerId = ownerId,
            Price = input.Price, QuantityInStock = input.QuantityInStock
        };
        var uploaded = new List<Image>();
        try
        {
            foreach (var upload in input.Images)
            {
                var image = await imageService.SaveAsync(upload, ownerId, cancellationToken);
                image.SortOrder = uploaded.Count;
                uploaded.Add(image);
            }
            product.Images.AddRange(uploaded);
            repository.Add(product);
            await repository.SaveAllAsync();
        }
        catch
        {
            await DeleteFilesAsync(uploaded);
            throw;
        }
        await cache.ClearProductCacheAsync();
        await events.SendToAllAsync("ProductCreated", new { id = product.Id, ownerId = product.OwnerId }, CancellationToken.None);
        await notification.CreateNotificationAsync(ownerId, NotificationType.ProductCreated, product.Id, product.Name);
        var followerIds = await store.ShopFollows
            .AsNoTracking()
            .Where(f => f.SellerId == ownerId)
            .Select(f => f.FollowerId)
            .Distinct()
            .ToListAsync(cancellationToken);
        foreach (var followerId in followerIds)
        {
            await notification.CreateNotificationAsync(
                followerId,
                NotificationType.NewProduct,
                product.Id,
                product.Name);
        }
        return product;
    }

    public async Task<Product> UpdateAsync(int id, ProductInput input, string? userId,
        CancellationToken cancellationToken = default)
    {
        var ownerId = RequireUser(userId);
        var product = await FindProductAsync(id);
        EnsureOwner(product, ownerId);

        var removedIds = input.RemoveImageIds.Distinct().ToHashSet();
        if (removedIds.Any(imageId => product.Images.All(image => image.Id != imageId)))
            throw new ValidationException("Every removed image must belong to this product.");
        var removed = product.Images.Where(image => removedIds.Contains(image.Id)).ToList();
        var retained = product.Images.Where(image => !removedIds.Contains(image.Id)).ToList();
        Validate(input, retained.Count);

        if (input.ImageOrder.Count > 0)
        {
            if (input.ImageOrder.Count != retained.Count ||
                !input.ImageOrder.ToHashSet().SetEquals(retained.Select(image => image.Id)))
                throw new ValidationException("ImageOrder must contain each retained image ID exactly once.");
            retained = input.ImageOrder.Select(imageId => retained.Single(image => image.Id == imageId)).ToList();
        }

        var uploaded = new List<Image>();
        try
        {
            foreach (var upload in input.Images)
                uploaded.Add(await imageService.SaveAsync(upload, ownerId, cancellationToken));

            product.Name = input.Name.Trim();
            product.Description = input.Description.Trim();
            product.Price = input.Price;
            product.Type = input.Type.Trim();
            product.Brand = input.Brand.Trim();
            product.QuantityInStock = input.QuantityInStock;
            foreach (var image in removed)
                imageRepository.Remove(image);
            product.Images = [.. retained, .. uploaded];
            for (var index = 0; index < product.Images.Count; index++)
                product.Images[index].SortOrder = index;
            await repository.SaveAllAsync();
        }
        catch
        {
            await DeleteFilesAsync(uploaded);
            throw;
        }
        await DeleteFilesAsync(removed);
        await cache.ClearProductCacheAsync();
        await events.SendToAllAsync("ProductUpdated", new { id = product.Id, ownerId = product.OwnerId },CancellationToken.None);
        await notification.CreateNotificationAsync(ownerId, NotificationType.ProductUpdated, product.Id, product.Name);
        return product;
    }

    public async Task DeleteAsync(int id, string? userId,
        CancellationToken cancellationToken = default)
    {
        var ownerId = RequireUser(userId);
        var product = await FindProductAsync(id);
        EnsureOwner(product, ownerId);
        var images = product.Images.ToList();
        repository.Remove(product);
        await repository.SaveAllAsync();
        await DeleteFilesAsync(images);
        await cache.ClearProductCacheAsync();
        await events.SendToAllAsync("ProductDeleted", new { id = product.Id, ownerId = product.OwnerId }, CancellationToken.None);
        await notification.CreateNotificationAsync(ownerId, NotificationType.ProductDeleted, null, product.Name);
    }

    public async Task<IReadOnlyList<string>> GetBrandsAsync(CancellationToken cancellationToken = default)
    {
        var version = await cache.GetProductCacheVersionAsync();
        var key = ProductCacheExtensions.GetProductBrandsCacheKey(version);
        var cached = await cache.GetAsync<IReadOnlyList<string>>(key);
        if (cached != null)
            return cached;
        var brands = await repository.ListAsync(new BrandListSpecification());
        await cache.SetAsync(key, brands, ProductCacheExtensions.CacheDuration);
        return brands;
    }

    public async Task<IReadOnlyList<string>> GetTypesAsync(CancellationToken cancellationToken = default)
    {
        var version = await cache.GetProductCacheVersionAsync();
        var key = ProductCacheExtensions.GetProductTypesCacheKey(version);
        var cached = await cache.GetAsync<IReadOnlyList<string>>(key);
        if (cached != null)
            return cached;
        var types = await repository.ListAsync(new TypeListSpecification());
        await cache.SetAsync(key, types, ProductCacheExtensions.CacheDuration);
        return types;
    }

    private async Task<Product> FindProductAsync(int id)
    {
        var product = await repository.GetEntityWithSpec(
            new BaseSpecification<Product>(product => product.Id == id))
            ?? throw new NotFoundException("Product not found.");
        OrderImages(product);
        return product;
    }

    private static void OrderImages(Product product) =>
        product.Images = product.Images.OrderBy(image => image.SortOrder).ThenBy(image => image.Id).ToList();

    private async Task DeleteFilesAsync(IEnumerable<Image> images)
    {
        foreach (var image in images)
            await imageService.DeleteAsync(image);
    }

    private static string RequireUser(string? userId) => !string.IsNullOrWhiteSpace(userId)
        ? userId
        : throw new AuthenticationException("An authenticated user ID is required.");

    private static void EnsureOwner(Product product, string userId)
    {
        if (product.OwnerId == null || product.OwnerId != userId)
            throw new ForbiddenException("Only the product owner can modify this product.");
    }

    private static void Validate(ProductInput input, int retainedImages)
    {
        if (string.IsNullOrWhiteSpace(input.Name) || input.Name.Length > 100 ||
            string.IsNullOrWhiteSpace(input.Description) || input.Description.Length > 500 ||
            string.IsNullOrWhiteSpace(input.Type) || input.Type.Length > Product.MaxTypeLength ||
            string.IsNullOrWhiteSpace(input.Brand) || input.Brand.Length > Product.MaxBrandLength ||
            input.Price < Product.MinPrice || input.Price > Product.MaxPrice ||
            input.QuantityInStock < 1)
            throw new ValidationException("Valid product details, price and stock are required.");
        if (retainedImages + input.Images.Count is < 1 or > Product.MaxImages)
            throw new ValidationException($"A product must have between 1 and {Product.MaxImages} images.");
    }
}
