using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using OrdersService.Models;
using OrdersService.Repositories;
using OrdersService.Services;
using Xunit;

namespace OrdersService.Tests;

/// <summary>Runs the real pipeline (routing, DI, JSON settings) with the database and notifications replaced by fakes.</summary>
public class OrdersApiTests
{
    private static readonly Order SeedOrder = new(
        Guid.Parse("1b2c3d4e-0000-4000-8000-000000000001"),
        "Ava Chen",
        149.50m,
        OrderStatus.Shipped,
        DateTimeOffset.UtcNow.AddDays(-3));

    private static WebApplicationFactory<Program> CreateFactory(FakeOrderRepository repository, FakeNotificationClient notifications) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IOrderRepository>();
                services.AddSingleton<IOrderRepository>(repository);
                services.RemoveAll<INotificationClient>();
                services.AddSingleton<INotificationClient>(notifications);
            }));

    [Fact]
    public async Task GetOrders_ReturnsJsonArrayWithCamelCaseFieldsAndStringStatus()
    {
        using var factory = CreateFactory(new FakeOrderRepository(SeedOrder), new FakeNotificationClient());
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/api/orders");

        response.EnsureSuccessStatusCode();
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var first = document.RootElement[0];

        Assert.Equal(JsonValueKind.Array, document.RootElement.ValueKind);
        Assert.True(first.TryGetProperty("customerName", out _));
        Assert.True(first.TryGetProperty("totalAmount", out _));
        Assert.Equal("Shipped", first.GetProperty("status").GetString());
    }

    [Fact]
    public async Task CreateOrder_SavesOrderAndNotifiesCustomer()
    {
        var repository = new FakeOrderRepository();
        var notifications = new FakeNotificationClient();
        using var factory = CreateFactory(repository, notifications);
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/orders",
            new { customerName = "  Ava Chen  ", totalAmount = 25.5m });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Ava Chen", created.GetProperty("customerName").GetString());
        Assert.Equal("Pending", created.GetProperty("status").GetString());

        Assert.Single(repository.Saved);
        Assert.Single(notifications.Notified);
        Assert.Equal("Ava Chen", notifications.Notified[0].CustomerName);
    }

    [Fact]
    public async Task CreateOrder_WithMissingFields_ReturnsBadRequestAndSavesNothing()
    {
        var repository = new FakeOrderRepository();
        var notifications = new FakeNotificationClient();
        using var factory = CreateFactory(repository, notifications);
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/orders",
            new { customerName = "", totalAmount = 0m });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(repository.Saved);
        Assert.Empty(notifications.Notified);
    }

    [Fact]
    public async Task Healthz_ReturnsHealthy()
    {
        using var factory = CreateFactory(new FakeOrderRepository(), new FakeNotificationClient());
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/healthz");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
