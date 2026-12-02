using Microsoft.AspNetCore.Http.HttpResults;
using Moq;
using OrdersService.Endpoints;
using OrdersService.Models;
using OrdersService.Repositories;
using Xunit;

namespace OrdersService.Tests;

public class OrderEndpointsTests
{
    [Fact]
    public async Task GetOrdersAsync_ReturnsOkWithRepositoryResults()
    {
        var expected = new List<Order>
        {
            new(Guid.NewGuid(), "Ava Chen", 10m, OrderStatus.Pending, DateTimeOffset.UtcNow),
        };

        var repository = new Mock<IOrderRepository>();
        repository
            .Setup(r => r.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(expected);

        var result = await OrderEndpoints.GetOrdersAsync(repository.Object, CancellationToken.None);

        Assert.Same(expected, result.Value);
        repository.Verify(r => r.GetAllAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetOrdersAsync_WhenRepositoryIsEmpty_ReturnsOkWithEmptyList()
    {
        var repository = new Mock<IOrderRepository>();
        repository
            .Setup(r => r.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(Array.Empty<Order>());

        var result = await OrderEndpoints.GetOrdersAsync(repository.Object, CancellationToken.None);

        Assert.IsType<Ok<IReadOnlyList<Order>>>(result);
        Assert.Empty(result.Value!);
    }
}
