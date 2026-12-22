
using System.Security.Claims;
using AgroConnect.Application.DTOs.CropRecommendations;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Farmer")]
public class CropRecommendationsController : ControllerBase
{
    private readonly ICropRecommendationService _service;

    public CropRecommendationsController(
        ICropRecommendationService service)
    {
        _service = service;
    }

    // Generate crop recommendations
    [HttpPost]
    public async Task<IActionResult> CreateRecommendation(
        [FromBody] CreateCropRecommendationRequest request)
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        try
        {
            var result = await _service.CreateRecommendationAsync(
                farmerId,
                request);

            return CreatedAtAction(
                nameof(GetRecommendationById),
                new { id = result.Id },
                result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Get all recommendations for logged-in farmer
    [HttpGet("my-recommendations")]
    public async Task<IActionResult> GetMyRecommendations()
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var result = await _service.GetMyRecommendationsAsync(farmerId);

        return Ok(result);
    }

    // Get a specific recommendation
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetRecommendationById(int id)
    {
        if (id <= 0)
            return BadRequest(new { message = "Invalid recommendation ID." });

        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var result = await _service.GetRecommendationByIdAsync(
            id,
            farmerId);

        if (result == null)
            return NotFound(new
            {
                message = "Crop recommendation not found."
            });

        return Ok(result);
    }
}
