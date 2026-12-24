
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface INotificationPreferenceRepository
{
    Task<NotificationPreference?> GetByUserIdAsync(string userId);

    Task<NotificationPreference> AddAsync(
        NotificationPreference preference);

    Task UpdateAsync(NotificationPreference preference);
}
