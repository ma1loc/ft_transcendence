using Core.Entities;

namespace Core.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IGenericRepository<TEntity> Repository<TEntity>() where TEntity : BaseEntity;

    IOrderRepository Orders { get; }

    Task<int> Complete();

    Task<bool> ReserveStockAsync(int productId, int quantity);

    Task ReleaseStockAsync(int productId, int quantity);

    Task<IUnitOfWorkTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default);
}
