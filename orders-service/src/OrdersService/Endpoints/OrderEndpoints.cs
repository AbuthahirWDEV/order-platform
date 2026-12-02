using Microsoft.AspNetCore.Http.HttpResults;
using OrdersService.Models;
using OrdersService.Repositories;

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
}
