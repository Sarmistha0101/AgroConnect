
using AgroConnect.Application.DTOs.Dashboard;
using AgroConnect.Application.Interfaces;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class DashboardRepository : IDashboardRepository
{
    private readonly ApplicationDbContext _context;

    public DashboardRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<FarmerDashboardResponse> GetFarmerDashboardAsync(
        string farmerId)
    {
        // 1. Get this farmer's crop listings
        var cropListings = _context.CropListings
            .Where(c => c.FarmerId == farmerId);

        // 2. Get orders received for this farmer's crops
        var orders = _context.Orders
            .Where(o => o.CropListing != null &&
                        o.CropListing.FarmerId == farmerId);

        // 3. Calculate crop listing statistics
        var totalCropListings = await cropListings.CountAsync();

        var activeCropListings = await cropListings
            .CountAsync(c => c.IsActive);

        var inactiveCropListings = await cropListings
            .CountAsync(c => !c.IsActive);

        // 4. Calculate order statistics
        var totalOrders = await orders.CountAsync();

        var pendingOrders = await orders
            .CountAsync(o => o.Status == "Pending");

        var confirmedOrders = await orders
            .CountAsync(o => o.Status == "Confirmed");

        var shippedOrders = await orders
            .CountAsync(o => o.Status == "Shipped");

        var deliveredOrders = await orders
            .CountAsync(o => o.Status == "Delivered");

        var cancelledOrders = await orders
            .CountAsync(o => o.Status == "Cancelled");

        // 5. Calculate revenue from delivered orders only
        var totalRevenue = await orders
            .Where(o => o.Status == "Delivered")
            .SumAsync(o => (decimal?)o.TotalAmount) ?? 0m;

        // 6. Get the five most recent orders
        var recentOrders = await orders
            .OrderByDescending(o => o.CreatedAt)
            .Take(5)
            .Select(o => new RecentOrderDto
            {
                OrderId = o.Id,
                CropName = o.CropListing!.CropName,
                Quantity = o.Quantity,
                Unit = o.CropListing.Unit,
                TotalAmount = o.TotalAmount,
                Status = o.Status,
                CreatedAt = o.CreatedAt
            })
            .ToListAsync();

        // 7. Return dashboard response
        return new FarmerDashboardResponse
        {
            TotalCropListings = totalCropListings,
            ActiveCropListings = activeCropListings,
            InactiveCropListings = inactiveCropListings,

            TotalOrders = totalOrders,
            PendingOrders = pendingOrders,
            ConfirmedOrders = confirmedOrders,
            ShippedOrders = shippedOrders,
            DeliveredOrders = deliveredOrders,
            CancelledOrders = cancelledOrders,

            TotalRevenue = totalRevenue,

            RecentOrders = recentOrders
        };
    }
}
