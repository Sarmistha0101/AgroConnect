
using AgroConnect.Application.DTOs.Notifications;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.SignalR;

namespace AgroConnect.API.Hubs;

public class SignalRNotificationPublisher : INotificationRealtimePublisher
{
    private readonly IHubContext<NotificationHub> _hubContext;

    public SignalRNotificationPublisher(
        IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task PublishAsync(
        AgroConnect.Core.Entities.Notification notification)
    {
        var notificationDto = new NotificationResponseDto
        {
            Id = notification.Id,
            Title = notification.Title,
            Message = notification.Message,
            Type = notification.Type,
            IsRead = notification.IsRead,
            CreatedAt = notification.CreatedAt
        };

        await _hubContext.Clients
            .Group($"user_{notification.UserId}")
            .SendAsync("ReceiveNotification", notificationDto);
    }

    public async Task PublishReadAsync(
        string userId,
        int notificationId)
    {
        await _hubContext.Clients
            .Group($"user_{userId}")
            .SendAsync("NotificationMarkedAsRead", notificationId);
    }

    public async Task PublishAllReadAsync(string userId)
    {
        await _hubContext.Clients
            .Group($"user_{userId}")
            .SendAsync("AllNotificationsMarkedAsRead");
    }
}
