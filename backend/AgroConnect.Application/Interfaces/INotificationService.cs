
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface INotificationService
{
    Task<Notification?> CreateAsync(
    string userId,
    string title,
    string message,
    string type);

    Task<IEnumerable<Notification>> GetMyNotificationsAsync(
    string userId);

    Task<int> GetUnreadCountAsync(string userId);

    Task<bool> MarkAsReadAsync(int notificationId, string userId);

    Task MarkAllAsReadAsync(string userId);
}
