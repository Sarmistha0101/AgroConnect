
namespace AgroConnect.Application.DTOs.Orders;

public class OrderResponse
{
    public int Id { get; set; }

    public int CropListingId { get; set; }

    public string CropName { get; set; } = string.Empty;

    public string BuyerId { get; set; } = string.Empty;

    public string FarmerId { get; set; } = string.Empty;

    public decimal Quantity { get; set; }

    public string Unit { get; set; } = string.Empty;

    public decimal PricePerUnit { get; set; }

    public decimal TotalAmount { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
