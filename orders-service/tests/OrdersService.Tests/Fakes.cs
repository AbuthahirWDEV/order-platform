using OrdersService.Models;
using OrdersService.Repositories;
using OrdersService.Services;

namespace OrdersService.Tests;

/// <summary>In-memory stand-in for the PostgreSQL repository, so API tests need no database.</summary>
public sealed class FakeOrderRepository(params Order[] seed) : IOrderRepository
{
    private readonly List<Order> _orders = seed.ToList();

    public IReadOnlyList<Order> Saved => _orders;

    public Task InitializeAsync(CancellationToken cancellationToken = default) => Task.CompletedTask;

    public Task<IReadOnlyList<Order>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        IReadOnlyList<Order> sorted = _orders.OrderByDescending(order => order.PlacedAt).ToList();
        return Task.FromResult(sorted);
    }

    public Task AddAsync(Order order, CancellationToken cancellationToken = default)
    {
        _orders.Add(order);
        return Task.CompletedTask;
    }
}

/// <summary>Records notifications instead of calling the notifications service.</summary>
public sealed class FakeNotificationClient : INotificationClient
{
    public List<Order> Notified { get; } = new();

    public Task NotifyOrderPlacedAsync(Order order, CancellationToken cancellationToken = default)
    {
        Notified.Add(order);
        return Task.CompletedTask;
    }
}
