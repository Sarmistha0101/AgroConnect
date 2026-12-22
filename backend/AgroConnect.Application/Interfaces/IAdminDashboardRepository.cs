
using AgroConnect.Application.DTOs.AdminDashboard;

namespace AgroConnect.Application.Interfaces;

public interface IAdminDashboardRepository
{
    Task<AdminDashboardResponse> GetOverviewAsync();
}
