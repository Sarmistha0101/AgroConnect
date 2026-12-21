namespace AgroConnect.Application.DTOs.MarketPrices;

public class CreateMarketPriceRequest
{
    public int MarketId { get; set; }
    public int CropCategoryId { get; set; }
    public decimal MinimumPrice { get; set; }
    public decimal MaximumPrice { get; set; }
    public decimal ModalPrice { get; set; }
    public string PriceUnit { get; set; } = "Quintal";
    public DateTime ArrivalDate { get; set; }
    public string DataSource { get; set; } = string.Empty;
}
