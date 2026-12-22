
using AgroConnect.Application.DTOs.AdminDashboard;
using AgroConnect.Application.Interfaces;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class AdminDashboardRepository : IAdminDashboardRepository
{
    private readonly ApplicationDbContext _context;

    public AdminDashboardRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<AdminDashboardResponse> GetOverviewAsync()
    {
        var response = new AdminDashboardResponse();

        // User statistics
        response.TotalUsers = await _context.Users.CountAsync();

        response.TotalFarmers = await CountUsersInRoleAsync("Farmer");
        response.TotalBuyers = await CountUsersInRoleAsync("Buyer");
        response.TotalAgriculturalExperts =
            await CountUsersInRoleAsync("AgriculturalExpert");
        response.TotalAdmins = await CountUsersInRoleAsync("Admin");

        // Crop listing statistics
        response.TotalCropListings =
            await _context.CropListings.CountAsync();

        response.ActiveCropListings =
            await _context.CropListings.CountAsync(x => x.IsActive);

        response.InactiveCropListings =
            await _context.CropListings.CountAsync(x => !x.IsActive);

        // Order statistics
        response.TotalOrders = await _context.Orders.CountAsync();

        response.PendingOrders =
            await _context.Orders.CountAsync(x => x.Status == "Pending");

        response.ConfirmedOrders =
            await _context.Orders.CountAsync(x => x.Status == "Confirmed");

        response.ShippedOrders =
            await _context.Orders.CountAsync(x => x.Status == "Shipped");

        response.DeliveredOrders =
            await _context.Orders.CountAsync(x => x.Status == "Delivered");

        response.CancelledOrders =
            await _context.Orders.CountAsync(x => x.Status == "Cancelled");

        // Problem report statistics
        response.TotalProblemReports =
            await _context.ProblemReports.CountAsync();

        response.PendingProblemReports =
            await _context.ProblemReports.CountAsync(x => x.Status == "Pending");

        response.InProgressProblemReports =
            await _context.ProblemReports.CountAsync(x => x.Status == "InProgress");

        response.ResolvedProblemReports =
            await _context.ProblemReports.CountAsync(x => x.Status == "Resolved");

        return response;
    }

    private async Task<int> CountUsersInRoleAsync(string roleName)
    {
        return await (
            from userRole in _context.UserRoles
            join role in _context.Roles
                on userRole.RoleId equals role.Id
            where role.Name == roleName
            select userRole.UserId
        )
        .Distinct()
        .CountAsync();
    }
}
