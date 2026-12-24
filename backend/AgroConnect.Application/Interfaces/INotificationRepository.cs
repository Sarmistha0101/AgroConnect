
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface INotificationRepository
{
    Task<Notification> AddAsync(Notification notification);

    Task<IEnumerable<Notification>> GetByUserIdAsync(
        string userId);

    Task<int> GetUnreadCountAsync(string userId);

    Task<Notification?> GetByIdAsync(int id);

    Task UpdateAsync(Notification notification);

    Task MarkAllAsReadAsync(string userId);
}
