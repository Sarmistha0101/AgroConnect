
using System.Security.Claims;
using AgroConnect.Application.DTOs.NotificationPreferences;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationPreferencesController : ControllerBase
{
    private readonly INotificationPreferenceService _preferenceService;

    public NotificationPreferencesController(
        INotificationPreferenceService preferenceService)
    {
        _preferenceService = preferenceService;
    }

    // GET: api/NotificationPreferences
    [HttpGet]
    public async Task<IActionResult> GetMyPreferences()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new
            {
                message = "Unable to identify the logged-in user."
            });
        }

        var preferences =
            await _preferenceService.GetMyPreferencesAsync(userId);

        return Ok(preferences);
    }

    // PUT: api/NotificationPreferences
    [HttpPut]
    public async Task<IActionResult> UpdatePreferences(
        [FromBody] UpdateNotificationPreferenceDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new
            {
                message = "Unable to identify the logged-in user."
            });
        }

        var updatedPreferences =
            await _preferenceService.UpdatePreferencesAsync(
                userId,
                request);

        return Ok(new
        {
            message = "Notification preferences updated successfully.",
            preferences = updatedPreferences
        });
    }
}
