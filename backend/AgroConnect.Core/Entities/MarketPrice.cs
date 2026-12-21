namespace AgroConnect.Core.Entities;

public class MarketPrice
{
    public int Id { get; set; }

    public int MarketId { get; set; }

    public Market Market { get; set; } = null!;

    public int CropCategoryId { get; set; }

    public CropCategory CropCategory { get; set; } = null!;

    public decimal MinimumPrice { get; set; }

    public decimal MaximumPrice { get; set; }

    public decimal ModalPrice { get; set; }

    public string PriceUnit { get; set; } = "Quintal";

    public DateTime ArrivalDate { get; set; }

    public string DataSource { get; set; } = string.Empty;

    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
}
