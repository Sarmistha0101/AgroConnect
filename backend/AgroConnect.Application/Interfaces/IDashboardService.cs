
using AgroConnect.Application.DTOs.Dashboard;

namespace AgroConnect.Application.Interfaces;

public interface IDashboardService
{
    Task<FarmerDashboardResponse> GetFarmerDashboardAsync(
        string farmerId);
}
