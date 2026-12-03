using OrdersService.Models;

namespace OrdersService.Repositories;

public interface IOrderRepository
{
    /// <summary>Creates the orders table if needed and seeds sample rows when configured.</summary>
    Task InitializeAsync(CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Order>> GetAllAsync(CancellationToken cancellationToken = default);

    Task AddAsync(Order order, CancellationToken cancellationToken = default);
}
