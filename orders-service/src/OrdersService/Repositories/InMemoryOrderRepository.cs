using Microsoft.Extensions.Options;
using OrdersService.Models;
using OrdersService.Options;

namespace OrdersService.Repositories;

/// <summary>
/// Development store kept in memory. It is replaced by a database-backed repository in the
/// local database and Azure SQL phases; the IOrderRepository contract stays the same.
/// </summary>
public sealed class InMemoryOrderRepository : IOrderRepository
{
    private readonly IReadOnlyList<Order> _orders;

    public InMemoryOrderRepository(IOptions<OrdersOptions> options)
    {
        _orders = options.Value.SeedSampleData
            ? CreateSampleOrders(DateTimeOffset.UtcNow)
            : Array.Empty<Order>();
    }

    public Task<IReadOnlyList<Order>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        // Newest first, so the most recent activity appears at the top of the list.
        IReadOnlyList<Order> sorted = _orders
            .OrderByDescending(order => order.PlacedAt)
            .ToList();

        return Task.FromResult(sorted);
    }

    private static IReadOnlyList<Order> CreateSampleOrders(DateTimeOffset now) =>
    [
        new(Guid.Parse("1b2c3d4e-0000-4000-8000-000000000001"), "Ava Chen", 149.50m, OrderStatus.Shipped, now.AddDays(-3)),
        new(Guid.Parse("9f8e7d6c-0000-4000-8000-000000000002"), "Marcus Reed", 42.00m, OrderStatus.Pending, now.AddDays(-1)),
        new(Guid.Parse("3a4b5c6d-0000-4000-8000-000000000003"), "Priya Nair", 318.25m, OrderStatus.Delivered, now.AddDays(-7)),
        new(Guid.Parse("7e8f9a0b-0000-4000-8000-000000000004"), "Diego Alvarez", 64.90m, OrderStatus.Confirmed, now.AddHours(-5)),
    ];
}
