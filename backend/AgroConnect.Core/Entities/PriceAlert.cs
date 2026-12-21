namespace AgroConnect.Core.Entities;

public class PriceAlert
{
    public int Id { get; set; }

    public string FarmerId { get; set; } = string.Empty;

    public int CropCategoryId { get; set; }

    public CropCategory CropCategory { get; set; } = null!;

    public decimal TargetPrice { get; set; }

    public string Condition { get; set; } = "AtOrAbove";

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? TriggeredAt { get; set; }
}
