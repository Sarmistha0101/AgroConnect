
using AgroConnect.Application.DTOs.NotificationPreferences;

namespace AgroConnect.Application.Interfaces;

public interface INotificationPreferenceService
{
    Task<NotificationPreferenceResponseDto> GetMyPreferencesAsync(
        string userId);

    Task<NotificationPreferenceResponseDto> UpdatePreferencesAsync(
        string userId,
        UpdateNotificationPreferenceDto request);
}
