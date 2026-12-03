using OrdersService.Models;

namespace OrdersService.Services;

/// <summary>
/// Calls POST /api/notifications. A failure is logged and does not undo the saved order,
/// so the customer still gets the order and the notification can be retried later.
/// </summary>
public sealed class NotificationClient(HttpClient httpClient, ILogger<NotificationClient> logger)
    : INotificationClient
{
    public async Task NotifyOrderPlacedAsync(Order order, CancellationToken cancellationToken = default)
    {
        try
        {
            using var response = await httpClient.PostAsJsonAsync(
                "/api/notifications",
                new { orderId = order.Id, customerName = order.CustomerName },
                cancellationToken);
            response.EnsureSuccessStatusCode();
        }
        catch (Exception exception) when (exception is HttpRequestException or TaskCanceledException)
        {
            logger.LogWarning(exception, "Order {OrderId} was saved, but its notification could not be sent.", order.Id);
        }
    }
}
