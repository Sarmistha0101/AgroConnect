
using AgroConnect.Application.DTOs.AdminDashboard;

namespace AgroConnect.Application.Interfaces;

public interface IAdminDashboardService
{
    Task<AdminDashboardResponse> GetOverviewAsync();
}
