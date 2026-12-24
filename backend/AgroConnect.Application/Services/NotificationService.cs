
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using Microsoft.Extensions.Logging;

namespace AgroConnect.Application.Services;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notificationRepository;
    private readonly INotificationRealtimePublisher _realtimePublisher;
    private readonly INotificationPreferenceRepository _preferenceRepository;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        INotificationRepository notificationRepository,
        INotificationRealtimePublisher realtimePublisher,
        INotificationPreferenceRepository preferenceRepository,
        ILogger<NotificationService> logger)
    {
        _notificationRepository = notificationRepository;
        _realtimePublisher = realtimePublisher;
        _preferenceRepository = preferenceRepository;
        _logger = logger;
    }

    public async Task<Notification?> CreateAsync(
        string userId,
        string title,
        string message,
        string type)
    {
        // Retrieve the user's notification preferences.
        var preference =
            await _preferenceRepository.GetByUserIdAsync(userId);

        // Check whether this notification category is enabled.
        bool isEnabled = IsNotificationEnabled(preference, type);

        if (!isEnabled)
        {
            _logger.LogInformation(
                "Notification of type {NotificationType} skipped for user {UserId} because it is disabled.",
                type,
                userId);

            return null;
        }

        // Create notification.
        var notification = new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            Type = type,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        // Save notification to database.
        var savedNotification =
            await _notificationRepository.AddAsync(notification);

        // Send real-time notification using SignalR.
        try
        {
            await _realtimePublisher.PublishAsync(savedNotification);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "Notification {NotificationId} was saved, but real-time delivery failed for user {UserId}.",
                savedNotification.Id,
                userId);
        }

        return savedNotification;
    }

    private static bool IsNotificationEnabled(
        NotificationPreference? preference,
        string type)
    {
        // Existing users without a preference record receive all notifications.
        if (preference == null)
        {
            return true;
        }

        return type.Trim().ToLowerInvariant() switch
        {
            "order" => preference.OrderNotifications,

            "disease" => preference.DiseaseAlerts,

            "weather" => preference.WeatherAlerts,

            "price" => preference.PriceAlerts,

            "system" => preference.SystemNotifications,

            // Unknown notification types remain enabled to avoid
            // accidentally suppressing existing notification categories.
            _ => true
        };
    }

    public async Task<IEnumerable<Notification>> GetMyNotificationsAsync(
        string userId)
    {
        return await _notificationRepository.GetByUserIdAsync(userId);
    }

    public async Task<int> GetUnreadCountAsync(string userId)
    {
        return await _notificationRepository.GetUnreadCountAsync(userId);
    }

    public async Task<bool> MarkAsReadAsync(
        int notificationId,
        string userId)
    {
        var notification =
            await _notificationRepository.GetByIdAsync(notificationId);

        if (notification == null || notification.UserId != userId)
        {
            return false;
        }

        notification.IsRead = true;

        await _notificationRepository.UpdateAsync(notification);

        try
        {
            await _realtimePublisher.PublishReadAsync(
                userId,
                notificationId);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "Could not broadcast read status for notification {NotificationId}.",
                notificationId);
        }

        return true;
    }

    public async Task MarkAllAsReadAsync(string userId)
    {
        await _notificationRepository.MarkAllAsReadAsync(userId);

        try
        {
            await _realtimePublisher.PublishAllReadAsync(userId);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "Could not broadcast mark-all-read status for user {UserId}.",
                userId);
        }
    }
}
