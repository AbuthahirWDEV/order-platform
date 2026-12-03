namespace OrdersService.Models;

/// <summary>Body of POST /api/orders. The service sets the id, status and placed time.</summary>
public sealed record CreateOrderRequest(string CustomerName, decimal TotalAmount);
