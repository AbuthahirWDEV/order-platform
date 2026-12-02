using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace OrdersService.Tests;

/// <summary>Runs the real pipeline (routing, DI, JSON settings) through an in-process test server.</summary>
public class OrdersApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;

    public OrdersApiTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetOrders_ReturnsJsonArrayWithCamelCaseFieldsAndStringStatus()
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/orders");

        response.EnsureSuccessStatusCode();
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);

        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var first = document.RootElement[0];

        Assert.Equal(JsonValueKind.Array, document.RootElement.ValueKind);
        Assert.True(first.TryGetProperty("customerName", out _));
        Assert.True(first.TryGetProperty("totalAmount", out _));
        Assert.Equal(JsonValueKind.String, first.GetProperty("status").ValueKind);
    }

    [Fact]
    public async Task GetOrders_WhenSampleDataDisabled_ReturnsEmptyArray()
    {
        using var factory = _factory.WithWebHostBuilder(builder =>
            builder.UseSetting("Orders:SeedSampleData", "false"));
        using var client = factory.CreateClient();

        var body = await client.GetStringAsync("/api/orders");

        Assert.Equal("[]", body);
    }

    [Fact]
    public async Task Healthz_ReturnsHealthy()
    {
        using var client = _factory.CreateClient();

        var response = await client.GetAsync("/healthz");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
