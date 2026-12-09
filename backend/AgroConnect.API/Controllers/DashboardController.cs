
using System.Security.Claims;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Farmer")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(
        IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    // GET: api/Dashboard/farmer
    // Only the logged-in farmer can view their dashboard
    [HttpGet("farmer")]
    public async Task<IActionResult> GetFarmerDashboard()
    {
        // Get logged-in farmer ID from JWT token
        var farmerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
        {
            return Unauthorized(new
            {
                message = "Farmer authentication required."
            });
        }

        // Retrieve dashboard information
        var dashboard = await _dashboardService
            .GetFarmerDashboardAsync(farmerId);

        return Ok(dashboard);
    }
}
