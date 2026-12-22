
using AgroConnect.Application.DTOs.AdminDashboard;
using AgroConnect.Application.Interfaces;

namespace AgroConnect.Application.Services;

public class AdminDashboardService : IAdminDashboardService
{
    private readonly IAdminDashboardRepository _repository;

    public AdminDashboardService(IAdminDashboardRepository repository)
    {
        _repository = repository;
    }

    public async Task<AdminDashboardResponse> GetOverviewAsync()
    {
        return await _repository.GetOverviewAsync();
    }
}
