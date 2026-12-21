namespace AgroConnect.Application.DTOs.MarketPrices;

public class MarketPriceResponse
{
    public int Id { get; set; }
    public int MarketId { get; set; }
    public string MarketName { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;
    public int CropCategoryId { get; set; }
    public string CropName { get; set; } = string.Empty;
    public decimal MinimumPrice { get; set; }
    public decimal MaximumPrice { get; set; }
    public decimal ModalPrice { get; set; }
    public string PriceUnit { get; set; } = string.Empty;
    public DateTime ArrivalDate { get; set; }
    public string DataSource { get; set; } = string.Empty;
}
