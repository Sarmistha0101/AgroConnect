
namespace AgroConnect.Core.Entities;

public class NotificationPreference
{
    public int Id { get; set; }

    public string UserId { get; set; } = string.Empty;

    public bool OrderNotifications { get; set; } = true;

    public bool DiseaseAlerts { get; set; } = true;

    public bool WeatherAlerts { get; set; } = true;

    public bool PriceAlerts { get; set; } = true;

    public bool SystemNotifications { get; set; } = true;
}
