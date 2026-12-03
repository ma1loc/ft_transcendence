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

    private static string GetCartKey(string userId)
    {
        return $"cart:user:{userId}";
    }

    public async Task<ShoppingCart?> GetCartAsync(string userId)
    {
        return await cache.GetAsync<ShoppingCart>(GetCartKey(userId));
    }

    public async Task<CartCommandResult> GetRefreshedCartAsync(string userId)
    {
        var key = GetCartKey(userId);
        var readResult = await cache.TryGetAsync<ShoppingCart>(key);
        if (readResult.Status == CacheReadStatus.Unavailable)
        {
            return new CartCommandResult(
                CartCommandStatus.Unavailable,
                Error: "Cart storage is unavailable.");
        }

        var cart = NormalizeCart(key, readResult.Value);
        await RefreshCartItemsAsync(cart);
        return new CartCommandResult(CartCommandStatus.Ok, cart);
    }

    public async Task<CartCommandResult> ExecuteCommandAsync(string userId, CartCommand command)
    {
        var validationError = ValidateCommandShape(command);
        if (validationError is not null)
        {
            return new CartCommandResult(CartCommandStatus.BadRequest, Error: validationError);
        }

        var key = GetCartKey(userId);
        var readResult = await cache.TryGetAsync<ShoppingCart>(key);
        if (readResult.Status == CacheReadStatus.Unavailable)
        {
            return new CartCommandResult(
                CartCommandStatus.Unavailable,
                Error: "Cart storage is unavailable.");
        }

        var currentCart = NormalizeCart(key, readResult.Value);
        if (!string.Equals(currentCart.Revision, command.ExpectedRevision, StringComparison.Ordinal))
        {
            await RefreshCartItemsAsync(currentCart);
            return new CartCommandResult(CartCommandStatus.Conflict, currentCart);
        }

        if (command.Type == "add" &&
            currentCart.Items.Count >= MaxDistinctItems &&
            !currentCart.Items.Any(item => item.ProductId == command.ProductId))
        {
            return new CartCommandResult(
                CartCommandStatus.CartFull,
                Error: "Cart cannot contain more than 50 distinct items.");
        }

        Dictionary<int, Product> products = [];
        if (command.Type != "clear")
        {
            var productIds = currentCart.Items.Select(item => item.ProductId);
            if (command.Type == "add")
            {
                productIds = productIds.Prepend(command.ProductId!.Value);
            }
            else if (command.Type == "remove")
            {
                productIds = productIds.Where(id => id != command.ProductId);
            }

            products = await LoadCartProductsAsync(productIds);
        }

        var applyError = await ApplyCommandAsync(currentCart, command, products);
        if (applyError is not null)
        {
            return new CartCommandResult(CartCommandStatus.BadRequest, Error: applyError);
        }

        RefreshCartItems(currentCart, products);
        currentCart.ClientSecret = null;
        currentCart.PaymentIntentId = null;
        currentCart.Revision = Guid.NewGuid().ToString("N");

        var saveResult = await cache.CompareAndSetByRevisionAsync(
            key,
            command.ExpectedRevision,
            currentCart,
            CartExpiration);

        if (saveResult.Status == CacheCompareAndSetStatus.Saved)
        {
            await NotifyCartUpdatedAsync(userId, currentCart.Revision);
            return new CartCommandResult(CartCommandStatus.Ok, currentCart);
        }

        if (saveResult.Status == CacheCompareAndSetStatus.Conflict)
        {
            var conflictCart = NormalizeCart(key, saveResult.CurrentValue);
            await RefreshCartItemsAsync(conflictCart);
            return new CartCommandResult(CartCommandStatus.Conflict, conflictCart);
        }

        return new CartCommandResult(
            CartCommandStatus.Unavailable,
            Error: "Cart storage is unavailable.");
    }

    public async Task<CartCommandResult> ClearRevisionAsync(string userId, string? expectedRevision)
    {
        var key = GetCartKey(userId);
        var normalizedExpectedRevision = string.IsNullOrEmpty(expectedRevision)
            ? null
            : expectedRevision;
        var clearedCart = new ShoppingCart
        {
            Id = key,
            Revision = Guid.NewGuid().ToString("N")
        };

        var saveResult = await cache.CompareAndSetByRevisionAsync(
            key,
            normalizedExpectedRevision,
            clearedCart,
            CartExpiration);

        if (saveResult.Status == CacheCompareAndSetStatus.Saved)
        {
            await NotifyCartUpdatedAsync(userId, clearedCart.Revision);
            return new CartCommandResult(CartCommandStatus.Ok, clearedCart);
        }

        if (saveResult.Status == CacheCompareAndSetStatus.Conflict)
        {
            return new CartCommandResult(CartCommandStatus.Conflict);
        }

        return new CartCommandResult(
            CartCommandStatus.Unavailable,
            Error: "Cart storage is unavailable.");
    }

    private async Task NotifyCartUpdatedAsync(string userId, string? revision)
    {
        try
        {
            await events.SendToUserAsync(userId, "CartUpdated", new { revision });
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not send CartUpdated for user {UserId}", userId);
        }
    }

    private static string? ValidateCommandShape(CartCommand? command)
    {
        if (command is null)
        {
            return "Invalid cart command.";
        }

        if (command.ExpectedRevision is not null &&
            string.IsNullOrWhiteSpace(command.ExpectedRevision))
        {
            return "expectedRevision must be null or a non-empty string.";
        }

        return command.Type switch
        {
            "add" => ValidateAddShape(command),
            "setQuantity" => ValidateSetQuantityShape(command),
            "remove" => ValidateRemoveShape(command),
            "clear" => ValidateClearShape(command),
            "setDeliveryMethod" => ValidateSetDeliveryMethodShape(command),
            _ => "Unsupported cart command type."
        };
    }

    private static string? ValidateAddShape(CartCommand command)
    {
        if (command.ProductId is null or < 1)
        {
            return "productId must be at least 1.";
        }

        if (command.Amount is null or < 1 or > MaxItemQuantity)
        {
            return "amount must be between 1 and 99.";
        }

        return null;
    }

    private static string? ValidateSetQuantityShape(CartCommand command)
    {
        if (command.ProductId is null or < 1)
        {
            return "productId must be at least 1.";
        }

        if (command.Quantity is null or < 1 or > MaxItemQuantity)
        {
            return "quantity must be between 1 and 99.";
        }

        return null;
    }

    private static string? ValidateRemoveShape(CartCommand command)
    {
        if (command.ProductId is null or < 1)
        {
            return "productId must be at least 1.";
        }

        return null;
    }

    private static string? ValidateClearShape(CartCommand command)
    {
        if (command.ProductId is not null ||
            command.Amount is not null ||
            command.Quantity is not null ||
            command.HasDeliveryMethodId ||
            command.DeliveryMethodId is not null)
        {
            return "clear must not include item or delivery fields.";
        }

        return null;
    }

    private static string? ValidateSetDeliveryMethodShape(CartCommand command)
    {
        if (!command.HasDeliveryMethodId)
        {
            return "deliveryMethodId is required.";
        }

        if (command.DeliveryMethodId is int deliveryId && deliveryId < 1)
        {
            return "Invalid delivery method.";
        }

        return null;
    }

    private async Task<string?> ApplyCommandAsync(
        ShoppingCart cart,
        CartCommand command,
        IReadOnlyDictionary<int, Product> products)
    {
        switch (command.Type)
        {
            case "add":
                return ApplyAdd(cart.Items, products, command.ProductId!.Value, command.Amount!.Value);
            case "setQuantity":
                return ApplySetQuantity(cart.Items, products, command.ProductId!.Value, command.Quantity!.Value);
            case "remove":
                cart.Items.RemoveAll(item => item.ProductId == command.ProductId);
                return null;
            case "clear":
                cart.Items.Clear();
                cart.DeliveryMethodId = null;
                return null;
            case "setDeliveryMethod":
                return await ApplySetDeliveryMethodAsync(cart, command.DeliveryMethodId);
            default:
                return "Unsupported cart command type.";
        }
    }

    private static string? ApplyAdd(
        List<CartItem> items,
        IReadOnlyDictionary<int, Product> products,
        int productId,
        int amount)
    {
        var existing = items.FirstOrDefault(item => item.ProductId == productId);
        var quantity = (long)(existing?.Quantity ?? 0) + amount;
        var validationError = ValidateStockIncrease(products, productId, quantity);
        if (validationError is not null)
        {
            return validationError;
        }

        if (existing is null)
        {
            var product = products[productId];
            items.Add(new CartItem
            {
                ProductId = productId,
                Quantity = (int)quantity,
                ProductName = product.Name,
                Price = product.Price,
                PictureUrl = GetPrimaryImageUrl(product),
                Brand = product.Brand,
                Type = product.Type
            });
        }
        else
        {
            existing.Quantity = (int)quantity;
        }

        return null;
    }

    private static string? ApplySetQuantity(
        List<CartItem> items,
        IReadOnlyDictionary<int, Product> products,
        int productId,
        int quantity)
    {
        var existing = items.FirstOrDefault(item => item.ProductId == productId);
        if (existing is null)
        {
            return "Item not found in cart.";
        }

        if (quantity > existing.Quantity)
        {
            var validationError = ValidateStockIncrease(products, productId, quantity);
            if (validationError is not null)
            {
                return validationError;
            }
        }

        existing.Quantity = quantity;
        return null;
    }

    private static string? ValidateStockIncrease(
        IReadOnlyDictionary<int, Product> products,
        int productId,
        long quantity)
    {
        if (!products.TryGetValue(productId, out var product) || product.QuantityInStock <= 0)
        {
            return "Product is unavailable or out of stock.";
        }

        var maxAllowed = Math.Min(MaxItemQuantity, product.QuantityInStock);
        return quantity > maxAllowed ? "Requested quantity exceeds the cart or stock limit." : null;
    }

    private async Task<string?> ApplySetDeliveryMethodAsync(
        ShoppingCart cart,
        int? deliveryMethodId)
    {
        if (deliveryMethodId is null)
        {
            cart.DeliveryMethodId = null;
            return null;
        }

        var delivery = await deliveryRepository.GetByIdAsync(deliveryMethodId.Value);
        if (delivery is null || delivery.Price < 0)
        {
            return "Invalid delivery method.";
        }

        cart.DeliveryMethodId = delivery.Id;
        return null;
    }

    private static ShoppingCart NormalizeCart(string key, ShoppingCart? cart)
    {
        if (cart is null)
        {
            return new ShoppingCart
            {
                Id = key,
                Revision = null
            };
        }

        cart.Id = key;
        cart.Items ??= [];
        cart.Items.RemoveAll(item => item is null);
        if (string.IsNullOrEmpty(cart.Revision))
        {
            cart.Revision = null;
        }

        return cart;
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

    private async Task RefreshCartItemsAsync(ShoppingCart cart)
    {
        if (cart.Items.Count == 0)
        {
            return;
        }

        var products = await LoadCartProductsAsync(cart.Items.Select(item => item.ProductId));
        RefreshCartItems(cart, products);
    }

    private static void RefreshCartItems(
        ShoppingCart cart,
        IReadOnlyDictionary<int, Product> products)
    {
        foreach (var item in cart.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var product))
            {
                item.AvailableQuantity = 0;
                item.Status = "unavailable";
                continue;
            }

            item.ProductName = product.Name;
            item.Price = product.Price;
            item.PictureUrl = GetPrimaryImageUrl(product);
            item.Brand = product.Brand;
            item.Type = product.Type;

            if (product.QuantityInStock <= 0)
            {
                item.AvailableQuantity = 0;
                item.Status = "unavailable";
                continue;
            }

            item.AvailableQuantity = product.QuantityInStock;
            item.Status = item.Quantity > product.QuantityInStock
                ? "stockShort"
                : "available";
        }
    }

    private static string GetPrimaryImageUrl(Product product)
    {
        return product.Images
            .OrderBy(image => image.SortOrder)
            .ThenBy(image => image.Id)
            .FirstOrDefault()?.Url ?? string.Empty;
    }
}
