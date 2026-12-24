
using AgroConnect.Application.DTOs.NotificationPreferences;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class NotificationPreferenceService
    : INotificationPreferenceService
{
    private readonly INotificationPreferenceRepository _repository;

    public NotificationPreferenceService(
        INotificationPreferenceRepository repository)
    {
        _repository = repository;
    }

    public async Task<NotificationPreferenceResponseDto>
        GetMyPreferencesAsync(string userId)
    {
        var preference = await _repository.GetByUserIdAsync(userId);

        // Create default preferences for a new user.
        if (preference == null)
        {
            preference = new NotificationPreference
            {
                UserId = userId,
                OrderNotifications = true,
                DiseaseAlerts = true,
                WeatherAlerts = true,
                PriceAlerts = true,
                SystemNotifications = true
            };

            await _repository.AddAsync(preference);
        }

        return MapToDto(preference);
    }

    public async Task<NotificationPreferenceResponseDto>
        UpdatePreferencesAsync(
            string userId,
            UpdateNotificationPreferenceDto request)
    {
        var preference = await _repository.GetByUserIdAsync(userId);

        if (preference == null)
        {
            preference = new NotificationPreference
            {
                UserId = userId
            };

            await _repository.AddAsync(preference);
        }

        preference.OrderNotifications = request.OrderNotifications;
        preference.DiseaseAlerts = request.DiseaseAlerts;
        preference.WeatherAlerts = request.WeatherAlerts;
        preference.PriceAlerts = request.PriceAlerts;
        preference.SystemNotifications = request.SystemNotifications;

        await _repository.UpdateAsync(preference);

        return MapToDto(preference);
    }

    private static NotificationPreferenceResponseDto MapToDto(
        NotificationPreference preference)
    {
        return new NotificationPreferenceResponseDto
        {
            OrderNotifications = preference.OrderNotifications,
            DiseaseAlerts = preference.DiseaseAlerts,
            WeatherAlerts = preference.WeatherAlerts,
            PriceAlerts = preference.PriceAlerts,
            SystemNotifications = preference.SystemNotifications
        };
    }
}
