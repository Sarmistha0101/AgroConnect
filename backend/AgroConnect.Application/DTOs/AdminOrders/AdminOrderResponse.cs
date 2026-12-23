
namespace AgroConnect.Application.DTOs.AdminOrders;

public class AdminOrderResponse
{
    public int Id { get; set; }

    public int CropListingId { get; set; }

    public string CropName { get; set; } = string.Empty;

    public string BuyerId { get; set; } = string.Empty;

    public string BuyerName { get; set; } = string.Empty;

    public string? BuyerEmail { get; set; }

    public string FarmerId { get; set; } = string.Empty;

    public string FarmerName { get; set; } = string.Empty;

    public string? FarmerEmail { get; set; }

    public decimal Quantity { get; set; }

    public string Unit { get; set; } = string.Empty;

    public decimal PricePerUnit { get; set; }

    public decimal TotalAmount { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
