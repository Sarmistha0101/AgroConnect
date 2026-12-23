
using AgroConnect.Application.DTOs.CropListings;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class AdminCropListingsController : ControllerBase
{
    private readonly ICropListingService _cropListingService;

    public AdminCropListingsController(
        ICropListingService cropListingService)
    {
        _cropListingService = cropListingService;
    }

    // GET: api/AdminCropListings
    // Admin can view all listings with optional search and status filter
    [HttpGet]
    public async Task<IActionResult> GetAllCropListings(
        [FromQuery] string? search,
        [FromQuery] bool? isActive)
    {
        var listings =
            await _cropListingService.GetAdminCropListingsAsync(
                search,
                isActive);

        return Ok(listings);
    }

    // PATCH: api/AdminCropListings/5/availability
    // Admin can activate or deactivate any crop listing
    [HttpPatch("{id:int}/availability")]
    public async Task<IActionResult> UpdateAvailability(
        int id,
        [FromBody] UpdateCropListingAvailabilityRequest request)
    {
        var updatedListing =
            await _cropListingService
                .UpdateAdminCropListingAvailabilityAsync(
                    id,
                    request.IsActive);

        if (updatedListing == null)
        {
            return NotFound(new
            {
                message = "Crop listing not found."
            });
        }

        return Ok(new
        {
            message = request.IsActive
                ? "Crop listing activated successfully."
                : "Crop listing deactivated successfully.",
            listing = updatedListing
        });
    }

    // DELETE: api/AdminCropListings/5
    // Admin can delete any crop listing
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteCropListing(int id)
    {
        try
        {
            var deleted =
                await _cropListingService.DeleteAdminCropListingAsync(id);

            if (!deleted)
            {
                return NotFound(new
                {
                    message = "Crop listing not found."
                });
            }

            return Ok(new
            {
                message = "Crop listing deleted successfully."
            });
        }
        catch (DbUpdateException)
        {
            return Conflict(new
            {
                message = "This crop listing cannot be deleted because it is referenced by other records, such as orders."
            });
        }
    }
}
