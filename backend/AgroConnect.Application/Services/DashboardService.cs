
using AgroConnect.Application.DTOs.Dashboard;
using AgroConnect.Application.Interfaces;

namespace AgroConnect.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IDashboardRepository _dashboardRepository;

    public DashboardService(
        IDashboardRepository dashboardRepository)
    {
        _dashboardRepository = dashboardRepository;
    }

    public async Task<FarmerDashboardResponse> GetFarmerDashboardAsync(
        string farmerId)
    {
        if (string.IsNullOrWhiteSpace(farmerId))
        {
            throw new ArgumentException(
                "Farmer ID cannot be empty.",
                nameof(farmerId));
        }

        return await _dashboardRepository
            .GetFarmerDashboardAsync(farmerId);
    }
}
