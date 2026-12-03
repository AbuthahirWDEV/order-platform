using OrdersService.Models;

namespace OrdersService.Services;

/// <summary>Tells the notifications service that an order was placed.</summary>
public interface INotificationClient
{
    Task NotifyOrderPlacedAsync(Order order, CancellationToken cancellationToken = default);
}
