
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminDashboardController : ControllerBase
{
    private readonly IAdminDashboardService _service;

    public AdminDashboardController(IAdminDashboardService service)
    {
        _service = service;
    }

    // GET: api/AdminDashboard/overview
    [HttpGet("overview")]
    public async Task<IActionResult> GetOverview()
    {
        var dashboard = await _service.GetOverviewAsync();

        return Ok(dashboard);
    }
}
