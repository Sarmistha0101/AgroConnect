
namespace AgroConnect.Application.DTOs.NotificationPreferences;

public class NotificationPreferenceResponseDto
{
    public bool OrderNotifications { get; set; }

    public bool DiseaseAlerts { get; set; }

    public bool WeatherAlerts { get; set; }

    public bool PriceAlerts { get; set; }

    public bool SystemNotifications { get; set; }
}
