namespace AgroConnect.Application.DTOs.AdminDashboard;

public class AdminDashboardResponse
{
    // User statistics
    public int TotalUsers { get; set; }
    public int TotalFarmers { get; set; }
    public int TotalBuyers { get; set; }
    public int TotalAgriculturalExperts { get; set; }
    public int TotalAdmins { get; set; }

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

    // Problem report statistics
    public int TotalProblemReports { get; set; }
    public int PendingProblemReports { get; set; }
    public int InProgressProblemReports { get; set; }
    public int ResolvedProblemReports { get; set; }
}