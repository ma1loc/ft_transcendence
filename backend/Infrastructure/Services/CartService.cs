using Core.Entities;
using Core.Interfaces;
using Core.Models;
using Core.Specifications;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Services;

public class CartService(
    ICacheService cache,
    IGenericRepository<Product> productRepository,
    IGenericRepository<DeliveryMethod> deliveryRepository,
    IRealtimeEventSender events,
    ILogger<CartService> logger) : ICartService
{
    private static readonly TimeSpan CartExpiration = TimeSpan.FromDays(30);
    private const int MaxDistinctItems = 50;
    private const int MaxItemQuantity = 99;
    private const string ItemFieldPrefix = "item:";
    private const string DeliveryMethodField = "deliveryMethodId";
    private const string VersionField = "version";

    private static string GetCartKey(string userId) => $"cart:hash:user:{userId}";
    private static string GetVersionKey(string userId) => $"cart:version:user:{userId}";
    private static string GetItemField(int productId) => $"{ItemFieldPrefix}{productId}";

    public async Task<ShoppingCart?> GetCartAsync(string userId)
    {
        var result = await GetCartResultAsync(userId);
        return result.Status == CartStatus.Ok ? result.Cart : null;
    }

    public async Task<CartResult> GetCartResultAsync(string userId)
    {
        var key = GetCartKey(userId);
        var hashFields = await cache.HashGetAllAsync(key);
        if (hashFields is null)
        {
            return Unavailable();
        }

        var cart = await BuildCartAsync(key, hashFields);
        return new CartResult(CartStatus.Ok, cart);
    }

    public async Task<CartResult> AddItemAsync(string userId, int productId, int amount)
    {
        if (productId <= 0)
        {
            return BadRequest("productId must be greater than zero.");
        }

        if (amount <= 0 || amount > MaxItemQuantity)
        {
            return BadRequest($"amount must be between 1 and {MaxItemQuantity}.");
        }

        var key = GetCartKey(userId);
        var hashFields = await cache.HashGetAllAsync(key);
        if (hashFields is null)
        {
            return Unavailable();
        }

        var itemQuantities = ParseItems(hashFields);
        var currentQuantity = itemQuantities.GetValueOrDefault(productId, 0);

        if (currentQuantity == 0 && itemQuantities.Count >= MaxDistinctItems)
        {
            return new CartResult(
                CartStatus.CartFull,
                Error: $"Cart cannot contain more than {MaxDistinctItems} distinct items.");
        }

        var product = await productRepository.GetByIdAsync(productId);
        var stockError = ValidateStock(product, (long)currentQuantity + amount);
        if (stockError is not null)
        {
            return BadRequest(stockError);
        }

        var updated = await cache.HashIncrementAsync(key, GetItemField(productId), amount, CartExpiration);
        if (updated is null)
        {
            return Unavailable();
        }

        await IncreaseVersionAsync(userId, key);
        await NotifyCartUpdatedAsync(userId);
        return await GetCartResultAsync(userId);
    }

    public async Task<CartResult> SetItemQuantityAsync(string userId, int productId, int quantity)
    {
        if (productId <= 0)
        {
            return BadRequest("productId must be greater than zero.");
        }

        if (quantity <= 0)
        {
            return await RemoveItemAsync(userId, productId);
        }

        if (quantity > MaxItemQuantity)
        {
            return BadRequest($"quantity must be between 1 and {MaxItemQuantity}.");
        }

        var key = GetCartKey(userId);
        var field = GetItemField(productId);
        var savedQuantityText = await cache.HashGetAsync(key, field);
        var existingQuantity = int.TryParse(savedQuantityText, out var parsed) ? parsed : 0;

        if (existingQuantity == 0)
        {
            var hashFields = await cache.HashGetAllAsync(key);
            if (hashFields is null)
            {
                return Unavailable();
            }

            if (ParseItems(hashFields).Count >= MaxDistinctItems)
            {
                return new CartResult(
                    CartStatus.CartFull,
                    Error: $"Cart cannot contain more than {MaxDistinctItems} distinct items.");
            }
        }

        if (quantity > existingQuantity)
        {
            var product = await productRepository.GetByIdAsync(productId);
            var stockError = ValidateStock(product, quantity);
            if (stockError is not null)
            {
                return BadRequest(stockError);
            }
        }

        var saved = await cache.HashSetAsync(key, field, quantity.ToString(), CartExpiration);
        if (!saved)
        {
            return Unavailable();
        }

        await IncreaseVersionAsync(userId, key);
        await NotifyCartUpdatedAsync(userId);
        return await GetCartResultAsync(userId);
    }

    public async Task<CartResult> RemoveItemAsync(string userId, int productId)
    {
        if (productId <= 0)
        {
            return BadRequest("productId must be greater than zero.");
        }

        var key = GetCartKey(userId);
        var deleted = await cache.HashDeleteAsync(key, GetItemField(productId));
        if (!deleted)
        {
            return Unavailable();
        }

        await IncreaseVersionAsync(userId, key);
        await NotifyCartUpdatedAsync(userId);
        return await GetCartResultAsync(userId);
    }

    public async Task<CartResult> SetDeliveryMethodAsync(string userId, int? deliveryMethodId)
    {
        var key = GetCartKey(userId);

        if (deliveryMethodId is null)
        {
            var removed = await cache.HashDeleteAsync(key, DeliveryMethodField);
            if (!removed)
            {
                return Unavailable();
            }
        }
        else
        {
            if (deliveryMethodId.Value <= 0)
            {
                return BadRequest("Invalid delivery method.");
            }

            var delivery = await deliveryRepository.GetByIdAsync(deliveryMethodId.Value);
            if (delivery is null || delivery.Price < 0)
            {
                return BadRequest("Invalid delivery method.");
            }

            var saved = await cache.HashSetAsync(key, DeliveryMethodField, delivery.Id.ToString(), CartExpiration);
            if (!saved)
            {
                return Unavailable();
            }
        }

        await IncreaseVersionAsync(userId, key);
        await NotifyCartUpdatedAsync(userId);
        return await GetCartResultAsync(userId);
    }

    public async Task<CartResult> ClearCartAsync(string userId)
    {
        var key = GetCartKey(userId);
        await cache.DeleteAsync(key);
        var version = await IncreaseVersionAsync(userId, key);
        await NotifyCartUpdatedAsync(userId);
        return new CartResult(CartStatus.Ok, new ShoppingCart { Id = key, Version = version });
    }

    public async Task<CartResult> RemoveOrderedItemsAsync(
        string userId,
        IEnumerable<(int ProductId, int Quantity)> orderedItems)
    {
        var key = GetCartKey(userId);
        var allSucceeded = true;

        foreach (var (productId, quantity) in orderedItems)
        {
            if (productId <= 0 || quantity <= 0)
            {
                continue;
            }

            var updated = await cache.HashDecrementOrDeleteAsync(key, GetItemField(productId), quantity, CartExpiration);
            if (!updated)
            {
                allSucceeded = false;
            }
        }

        if (!await cache.HashDeleteAsync(key, DeliveryMethodField))
        {
            allSucceeded = false;
        }

        if (!allSucceeded)
        {
            return Unavailable();
        }

        await IncreaseVersionAsync(userId, key);
        await NotifyCartUpdatedAsync(userId);
        return await GetCartResultAsync(userId);
    }

    private async Task<long> IncreaseVersionAsync(string userId, string cartKey)
    {
        var version = await cache.IncrementAsync(GetVersionKey(userId));
        await cache.HashSetAsync(cartKey, VersionField, version.ToString(), CartExpiration);
        return version;
    }

    private async Task<ShoppingCart> BuildCartAsync(string key, Dictionary<string, string> hashFields)
    {
        var cart = new ShoppingCart { Id = key };

        if (hashFields.TryGetValue(VersionField, out var savedVersion) &&
            long.TryParse(savedVersion, out var version) &&
            version > 0)
        {
            cart.Version = version;
        }

        if (hashFields.TryGetValue(DeliveryMethodField, out var savedDeliveryId) &&
            int.TryParse(savedDeliveryId, out var deliveryId) &&
            deliveryId > 0)
        {
            cart.DeliveryMethodId = deliveryId;
        }

        var itemQuantities = ParseItems(hashFields);
        if (itemQuantities.Count == 0)
        {
            return cart;
        }

        var products = await LoadCartProductsAsync(itemQuantities.Keys);

        foreach (var (productId, quantity) in itemQuantities.OrderBy(pair => pair.Key))
        {
            if (!products.TryGetValue(productId, out var product))
            {
                cart.Items.Add(new CartItem
                {
                    ProductId = productId,
                    ProductName = string.Empty,
                    Price = 0,
                    Quantity = quantity,
                    AvailableQuantity = 0,
                    Status = "unavailable",
                    PictureUrl = string.Empty,
                    Brand = string.Empty,
                    Type = string.Empty
                });
                continue;
            }

            var availableQuantity = Math.Max(0, product.QuantityInStock);
            var status = availableQuantity <= 0
                ? "unavailable"
                : quantity > availableQuantity
                    ? "stockShort"
                    : "available";

            cart.Items.Add(new CartItem
            {
                ProductId = product.Id,
                ProductName = product.Name,
                Price = product.Price,
                Quantity = quantity,
                AvailableQuantity = availableQuantity,
                Status = status,
                PictureUrl = GetPrimaryImageUrl(product),
                Brand = product.Brand,
                Type = product.Type
            });
        }

        return cart;
    }

    private static Dictionary<int, int> ParseItems(Dictionary<string, string> entries)
    {
        var items = new Dictionary<int, int>();
        foreach (var (field, value) in entries)
        {
            if (!field.StartsWith(ItemFieldPrefix, StringComparison.Ordinal))
            {
                continue;
            }

            if (int.TryParse(field.AsSpan(ItemFieldPrefix.Length), out var productId) &&
                productId > 0 &&
                int.TryParse(value, out var quantity) &&
                quantity > 0)
            {
                items[productId] = quantity;
            }
        }

        return items;
    }

    private static string? ValidateStock(Product? product, long requestedQuantity)
    {
        if (product is null || product.QuantityInStock <= 0)
        {
            return "Product is unavailable or out of stock.";
        }

        var maxAllowed = Math.Min(MaxItemQuantity, product.QuantityInStock);
        return requestedQuantity > maxAllowed
            ? "Requested quantity exceeds the cart or stock limit."
            : null;
    }

    private async Task<Dictionary<int, Product>> LoadCartProductsAsync(IEnumerable<int> productIds)
    {
        var ids = productIds.Distinct().Take(MaxDistinctItems).ToList();
        if (ids.Count == 0)
        {
            return [];
        }

        var spec = new ProductSpecification(new ProductSpecParams
        {
            Ids = ids.Select(id => id.ToString()).ToList(),
            PageSize = MaxDistinctItems
        });

        var products = await productRepository.ListAsync(spec);
        return products.ToDictionary(product => product.Id);
    }

    private static string GetPrimaryImageUrl(Product product)
    {
        return product.Images
            .OrderBy(image => image.SortOrder)
            .ThenBy(image => image.Id)
            .FirstOrDefault()?.Url ?? string.Empty;
    }

    private async Task NotifyCartUpdatedAsync(string userId)
    {
        try
        {
            await events.SendToUserAsync(userId, "CartUpdated", new { });
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not send CartUpdated for user {UserId}", userId);
        }
    }

    private static CartResult BadRequest(string error) =>
        new(CartStatus.BadRequest, Error: error);

    private static CartResult Unavailable() =>
        new(CartStatus.Unavailable, Error: "Cart storage is unavailable.");
}
