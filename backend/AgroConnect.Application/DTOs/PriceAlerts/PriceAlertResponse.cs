namespace AgroConnect.Application.DTOs.PriceAlerts;

public class PriceAlertResponse
{
    public int Id { get; set; }
    public int CropCategoryId { get; set; }
    public string CropName { get; set; } = string.Empty;
    public decimal TargetPrice { get; set; }
    public string Condition { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? TriggeredAt { get; set; }
}
