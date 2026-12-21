namespace AgroConnect.Application.DTOs.PriceAlerts;

public class CreatePriceAlertRequest
{
    public int CropCategoryId { get; set; }
    public decimal TargetPrice { get; set; }
    public string Condition { get; set; } = "AtOrAbove";
}
