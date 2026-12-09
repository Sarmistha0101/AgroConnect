
using AgroConnect.Application.DTOs.Dashboard;

namespace AgroConnect.Application.Interfaces;

public interface IDashboardRepository
{
    Task<FarmerDashboardResponse> GetFarmerDashboardAsync(
        string farmerId);
}
