
namespace AgroConnect.Application.DTOs.Dashboard;

public class FarmerDashboardResponse
{
    // Crop listing statistics
    public int TotalCropListings { get; set; }
    public int ActiveCropListings { get; set; }
    public int InactiveCropListings { get; set; }

    // Order statistics
    public int TotalOrders { get; set; }
    public int PendingOrders { get; set; }
    public int ConfirmedOrders { get; set; }
    public int ShippedOrders { get; set; }
    public int DeliveredOrders { get; set; }
    public int CancelledOrders { get; set; }

    // Revenue from delivered orders
    public decimal TotalRevenue { get; set; }

    // Latest orders
    public List<RecentOrderDto> RecentOrders { get; set; } = [];
}

public class RecentOrderDto
{
    public int OrderId { get; set; }
    public string CropName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
