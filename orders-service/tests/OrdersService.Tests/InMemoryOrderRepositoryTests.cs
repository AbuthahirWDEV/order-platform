using OrdersService.Options;
using OrdersService.Repositories;
using Xunit;

namespace OrdersService.Tests;

public class InMemoryOrderRepositoryTests
{
    private static InMemoryOrderRepository CreateRepository(bool seed) =>
        new(Microsoft.Extensions.Options.Options.Create(new OrdersOptions { SeedSampleData = seed }));

    [Fact]
    public async Task GetAllAsync_WhenSeeded_ReturnsSampleOrdersNewestFirst()
    {
        var repository = CreateRepository(seed: true);

        var orders = await repository.GetAllAsync();

        Assert.NotEmpty(orders);
        var dates = orders.Select(o => o.PlacedAt).ToList();
        Assert.Equal(dates.OrderByDescending(d => d).ToList(), dates);
    }

    [Fact]
    public async Task GetAllAsync_WhenNotSeeded_ReturnsEmptyList()
    {
        var repository = CreateRepository(seed: false);

        var orders = await repository.GetAllAsync();

        Assert.Empty(orders);
    }

    [Fact]
    public async Task GetAllAsync_WhenCancelled_ThrowsOperationCanceledException()
    {
        var repository = CreateRepository(seed: true);
        using var cts = new CancellationTokenSource();
        cts.Cancel();

        await Assert.ThrowsAsync<OperationCanceledException>(() => repository.GetAllAsync(cts.Token));
    }
}
