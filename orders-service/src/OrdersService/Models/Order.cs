namespace OrdersService.Models;

public sealed record Order(
    Guid Id,
    string CustomerName,
    decimal TotalAmount,
    OrderStatus Status,
    DateTimeOffset PlacedAt);
