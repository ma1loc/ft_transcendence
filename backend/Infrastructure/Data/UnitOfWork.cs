using System.Collections;
using Core.Entities;
using Core.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Infrastructure.Data;

public class UnitOfWork(StoreContext context) : IUnitOfWork
{
    private readonly Hashtable _repositories = new();
    private IOrderRepository? _orderRepository;

    public IOrderRepository Orders =>
        _orderRepository ??= new OrderRepository(context);

    public IGenericRepository<TEntity> Repository<TEntity>() where TEntity : BaseEntity
    {
        var type = typeof(TEntity).Name;

        if (!_repositories.ContainsKey(type))
        {
            var repositoryType = typeof(GenericRepository<>);
            var repositoryInstance = Activator.CreateInstance(
                repositoryType.MakeGenericType(typeof(TEntity)), context);

            _repositories.Add(type, repositoryInstance);
        }

        return (IGenericRepository<TEntity>)_repositories[type]!;
    }

    public async Task<int> Complete()
    {
        return await context.SaveChangesAsync();
    }

    public async Task<bool> ReserveStockAsync(int productId, int quantity)
    {
        if (quantity <= 0)
            return false;

        // Concurrency-safe atomic stock decrement in SQL Server
        var rowsAffected = await context.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [Products] SET [QuantityInStock] = [QuantityInStock] - {quantity} WHERE [Id] = {productId} AND [QuantityInStock] >= {quantity};"
        );

        return rowsAffected > 0;
    }

    public async Task ReleaseStockAsync(int productId, int quantity)
    {
        if (quantity <= 0)
            return;

        await context.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [Products] SET [QuantityInStock] = [QuantityInStock] + {quantity} WHERE [Id] = {productId};"
        );
    }

    public async Task<IUnitOfWorkTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
    {
        var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        return new EfUnitOfWorkTransaction(transaction);
    }

    public void Dispose()
    {
        context.Dispose();
        GC.SuppressFinalize(this);
    }

    private sealed class EfUnitOfWorkTransaction(IDbContextTransaction transaction) : IUnitOfWorkTransaction
    {
        public Task CommitAsync(CancellationToken cancellationToken = default) =>
            transaction.CommitAsync(cancellationToken);

        public Task RollbackAsync(CancellationToken cancellationToken = default) =>
            transaction.RollbackAsync(cancellationToken);

        public ValueTask DisposeAsync() => transaction.DisposeAsync();

        public void Dispose() => transaction.Dispose();
    }
}
