using System.Security.Claims;
using AgroConnect.Application.DTOs.PriceAlerts;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Farmer")]
public class PriceAlertsController : ControllerBase
{
    private readonly IPriceAlertService _service;

    public PriceAlertsController(IPriceAlertService service)
    {
        _service = service;
    }

    // Farmer: Create a price alert
    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreatePriceAlertRequest request)
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        try
        {
            var alert = await _service.CreateAsync(request, farmerId);
            return Ok(alert);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Farmer: View their own price alerts
    [HttpGet("my-alerts")]
    public async Task<IActionResult> GetMyAlerts()
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var alerts = await _service.GetMyAlertsAsync(farmerId);
        return Ok(alerts);
    }

    // Farmer: Deactivate their own price alert
    [HttpPut("{id:int}/deactivate")]
    public async Task<IActionResult> Deactivate(int id)
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        if (id <= 0)
        {
            return BadRequest(new
            {
                message = "Invalid price alert ID."
            });
        }

        var deactivated = await _service.DeactivateAsync(id, farmerId);

        if (!deactivated)
        {
            return NotFound(new
            {
                message = "Price alert not found or you do not own this alert."
            });
        }

        return Ok(new
        {
            message = "Price alert deactivated successfully."
        });
    }
}
