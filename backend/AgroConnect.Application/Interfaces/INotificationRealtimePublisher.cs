
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface INotificationRealtimePublisher
{
    Task PublishAsync(Notification notification);

    Task PublishReadAsync(string userId, int notificationId);

    Task PublishAllReadAsync(string userId);
}
