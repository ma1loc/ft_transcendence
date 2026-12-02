namespace Core.Interfaces;

public enum SellerSaleChangeStatus
{
    Updated,
    NotFound,
    InvalidState,
    ProviderUnavailable,
    RefundNotConfirmed
}

public sealed record SellerSaleChangeResult(
    SellerSaleChangeStatus Status,
    string? Message = null);

public interface ISellerSalesService
{
    Task<SellerSaleChangeResult> ShipAsync(
        int sellerOrderId, string sellerId, CancellationToken cancellationToken = default);

    Task<SellerSaleChangeResult> DeliverAsync(
        int sellerOrderId, string sellerId, CancellationToken cancellationToken = default);

    Task<SellerSaleChangeResult> CancelAsync(
        int sellerOrderId, string sellerId, CancellationToken cancellationToken = default);
}
