using Microsoft.Extensions.Options;
using Npgsql;
using OrdersService.Models;
using OrdersService.Options;

namespace OrdersService.Repositories;

/// <summary>Stores orders in the PostgreSQL "orders" database.</summary>
public sealed class PostgresOrderRepository(NpgsqlDataSource dataSource, IOptions<OrdersOptions> options)
    : IOrderRepository
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await using (var create = dataSource.CreateCommand("""
            CREATE TABLE IF NOT EXISTS orders (
                id UUID PRIMARY KEY,
                customer_name VARCHAR(200) NOT NULL,
                total_amount NUMERIC(12, 2) NOT NULL,
                status VARCHAR(20) NOT NULL,
                placed_at TIMESTAMPTZ NOT NULL
            );
            CREATE INDEX IF NOT EXISTS ix_orders_placed_at ON orders (placed_at);
            """))
        {
            await create.ExecuteNonQueryAsync(cancellationToken);
        }

        if (options.Value.SeedSampleData)
        {
            await SeedIfEmptyAsync(cancellationToken);
        }
    }

    public async Task<IReadOnlyList<Order>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var command = dataSource.CreateCommand(
            "SELECT id, customer_name, total_amount, status, placed_at FROM orders ORDER BY placed_at DESC");
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var orders = new List<Order>();
        while (await reader.ReadAsync(cancellationToken))
        {
            orders.Add(new Order(
                reader.GetGuid(0),
                reader.GetString(1),
                reader.GetDecimal(2),
                Enum.Parse<OrderStatus>(reader.GetString(3)),
                reader.GetFieldValue<DateTimeOffset>(4)));
        }

        return orders;
    }

    public async Task AddAsync(Order order, CancellationToken cancellationToken = default)
    {
        await using var command = dataSource.CreateCommand(
            "INSERT INTO orders (id, customer_name, total_amount, status, placed_at) VALUES ($1, $2, $3, $4, $5)");
        command.Parameters.AddWithValue(order.Id);
        command.Parameters.AddWithValue(order.CustomerName);
        command.Parameters.AddWithValue(order.TotalAmount);
        command.Parameters.AddWithValue(order.Status.ToString());
        command.Parameters.AddWithValue(order.PlacedAt);

        await command.ExecuteNonQueryAsync(cancellationToken);
    }

    private async Task SeedIfEmptyAsync(CancellationToken cancellationToken)
    {
        await using var count = dataSource.CreateCommand("SELECT COUNT(*) FROM orders");
        var existing = (long)(await count.ExecuteScalarAsync(cancellationToken))!;
        if (existing > 0)
        {
            return;
        }

        foreach (var order in CreateSampleOrders(DateTimeOffset.UtcNow))
        {
            await AddAsync(order, cancellationToken);
        }
    }

    private static IReadOnlyList<Order> CreateSampleOrders(DateTimeOffset now) =>
    [
        new(Guid.Parse("1b2c3d4e-0000-4000-8000-000000000001"), "Ava Chen", 149.50m, OrderStatus.Shipped, now.AddDays(-3)),
        new(Guid.Parse("9f8e7d6c-0000-4000-8000-000000000002"), "Marcus Reed", 42.00m, OrderStatus.Pending, now.AddDays(-1)),
        new(Guid.Parse("3a4b5c6d-0000-4000-8000-000000000003"), "Priya Nair", 318.25m, OrderStatus.Delivered, now.AddDays(-7)),
        new(Guid.Parse("7e8f9a0b-0000-4000-8000-000000000004"), "Diego Alvarez", 64.90m, OrderStatus.Confirmed, now.AddHours(-5)),
    ];
}
