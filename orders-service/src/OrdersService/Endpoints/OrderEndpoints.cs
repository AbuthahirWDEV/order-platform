using Microsoft.AspNetCore.Http.HttpResults;
using OrdersService.Models;
using OrdersService.Repositories;
using OrdersService.Services;

namespace OrdersService.Endpoints;

public static class OrderEndpoints
{
    public static IEndpointRouteBuilder MapOrderEndpoints(this IEndpointRouteBuilder app)
    {
        var orders = app.MapGroup("/api/orders").WithTags("Orders");

        orders.MapGet("", GetOrdersAsync)
            .WithName("GetOrders")
            .WithSummary("Lists orders, newest first.")
            .Produces<IReadOnlyList<Order>>(StatusCodes.Status200OK);

        orders.MapPost("", CreateOrderAsync)
            .WithName("CreateOrder")
            .WithSummary("Saves a new order and asks the notifications service to notify the customer.")
            .Produces<Order>(StatusCodes.Status201Created)
            .ProducesValidationProblem();

        return app;
    }

    /// <summary>Kept static and free of HTTP state so it can be unit tested directly.</summary>
    public static async Task<Ok<IReadOnlyList<Order>>> GetOrdersAsync(
        IOrderRepository repository,
        CancellationToken cancellationToken)
    {
        var orders = await repository.GetAllAsync(cancellationToken);
        return TypedResults.Ok(orders);
    }

    public static async Task<Results<Created<Order>, ValidationProblem>> CreateOrderAsync(
        CreateOrderRequest request,
        IOrderRepository repository,
        INotificationClient notifications,
        CancellationToken cancellationToken)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(request.CustomerName))
        {
            errors["customerName"] = ["Customer name is required."];
        }

        if (request.TotalAmount <= 0)
        {
            errors["totalAmount"] = ["Total must be greater than zero."];
        }

        if (errors.Count > 0)
        {
            return TypedResults.ValidationProblem(errors);
        }

        var order = new Order(
            Guid.NewGuid(),
            request.CustomerName.Trim(),
            decimal.Round(request.TotalAmount, 2),
            OrderStatus.Pending,
            DateTimeOffset.UtcNow);

        await repository.AddAsync(order, cancellationToken);
        await notifications.NotifyOrderPlacedAsync(order, cancellationToken);

        return TypedResults.Created($"/api/orders/{order.Id}", order);
    }
}
