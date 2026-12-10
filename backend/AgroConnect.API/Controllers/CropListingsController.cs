
using AgroConnect.Application.DTOs.CropListings;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace AgroConnect.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class CropListingsController : ControllerBase
{
    private readonly ICropListingService _cropListingService;
private readonly IWebHostEnvironment _environment;
    public CropListingsController(
    ICropListingService cropListingService,
    IWebHostEnvironment environment)
{
    _cropListingService = cropListingService;
    _environment = environment;
}
    // POST: api/CropListings
    // Only Farmers can create crop listings
    [Authorize(Roles = "Farmer")]
    [HttpPost]
    public async Task<IActionResult> CreateCropListing(
        CreateCropListingRequest request)
    {
        var farmerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        CropListingResponse result;

try
{
    result = await _cropListingService.CreateCropListingAsync(
        request, farmerId);
}
catch (ArgumentException ex)
{
    return BadRequest(new
    {
        message = ex.Message
    });
}

        return CreatedAtAction(
            nameof(GetCropListingById),
            new { id = result.Id },
            result);
    }

    // GET: api/CropListings
    // Anyone can view active crop listings
    [HttpGet]
    public async Task<IActionResult> GetAllCropListings()
    {
        var listings =
            await _cropListingService.GetAllCropListingsAsync();

        return Ok(listings);
    }
// GET: api/CropListings/my-listings
// Only Farmers can view their own listings
[Authorize(Roles = "Farmer")]
[HttpGet("my-listings")]
public async Task<IActionResult> GetMyCropListings()
{
    var farmerId = User.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (string.IsNullOrEmpty(farmerId))
        return Unauthorized();

    var listings =
        await _cropListingService.GetMyCropListingsAsync(farmerId);

    return Ok(listings);
}
    // GET: api/CropListings/5
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetCropListingById(int id)
    {
        var listing =
            await _cropListingService.GetCropListingByIdAsync(id);

        if (listing == null)
            return NotFound(new { message = "Crop listing not found." });

        return Ok(listing);
    }

    // PUT: api/CropListings/5
    // Farmers can update only their own listings
    [Authorize(Roles = "Farmer")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateCropListing(
        int id,
        CreateCropListingRequest request)
    {
        var farmerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        CropListingResponse? listing;

try
{
    listing = await _cropListingService.UpdateCropListingAsync(
        id, request, farmerId);
}
catch (ArgumentException ex)
{
    return BadRequest(new
    {
        message = ex.Message
    });
}

        if (listing == null)
            return NotFound(new
            {
                message = "Crop listing not found or you do not own it."
            });

        return Ok(listing);
    }

// Update Crop Listing Availability (Active / Inactive)
[Authorize(Roles = "Farmer")]
[HttpPatch("{id:int}/availability")]
public async Task<IActionResult> UpdateCropListingAvailability(
    int id,
    UpdateCropListingAvailabilityRequest request)
{
    var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (string.IsNullOrEmpty(farmerId))
    {
        return Unauthorized("Farmer identity not found.");
    }

    var updatedListing = await _cropListingService
        .UpdateCropListingAvailabilityAsync(
            id,
            request.IsActive,
            farmerId);

    if (updatedListing == null)
    {
        return NotFound("Crop listing not found or you do not own this listing.");
    }

    return Ok(updatedListing);
}


    // POST: api/CropListings/5/image
    // Only the owner of a listing can upload its image
    [Authorize(Roles = "Farmer")]
    [HttpPost("{id:int}/image")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<IActionResult> UploadCropListingImage(
    int id,
    IFormFile image)
    {
        var farmerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
        {
            return Unauthorized();
        }

        if (image == null || image.Length == 0)
        {
            return BadRequest(new
            {
                message = "Please select an image."
            });
        }

        // Maximum file size: 5 MB
        if (image.Length > 5 * 1024 * 1024)
        {
            return BadRequest(new
            {
                message = "Image size cannot exceed 5 MB."
            });
        }

        // Allow only supported image extensions
        var allowedExtensions = new[]
        {
            ".jpg", ".jpeg", ".png", ".webp"
        };

        var extension = Path.GetExtension(image.FileName)
            .ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(new
            {
                message = "Only JPG, JPEG, PNG and WebP images are allowed."
            });
        }

        // Validate the declared image content type
        var allowedContentTypes = new[]
        {
            "image/jpeg",
            "image/png",
            "image/webp"
        };

        if (!allowedContentTypes.Contains(image.ContentType.ToLowerInvariant()))
        {
            return BadRequest(new
            {
                message = "Invalid image content type."
            });
        }

        // Create the upload directory
        var uploadFolder = Path.Combine(
            _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
            "uploads",
            "crops");

        Directory.CreateDirectory(uploadFolder);

        // Generate a unique filename
        var fileName = $"{Guid.NewGuid()}{extension}";

        var filePath = Path.Combine(uploadFolder, fileName);

        // Save the image
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await image.CopyToAsync(stream);
        }

        // Store the public URL in the database
        var imageUrl = $"/uploads/crops/{fileName}";

        try
        {
            var updatedListing =
                await _cropListingService.UpdateCropListingImageAsync(
                    id,
                    imageUrl,
                    farmerId);

            if (updatedListing == null)
            {
                System.IO.File.Delete(filePath);

                return NotFound(new
                {
                    message = "Crop listing not found or you do not own it."
                });
            }

            return Ok(new
            {
                message = "Crop image uploaded successfully.",
                imageUrl = updatedListing.ImageUrl,
                listing = updatedListing
            });
        }
        catch
        {
            if (System.IO.File.Exists(filePath))
            {
                System.IO.File.Delete(filePath);
            }

            throw;
        }
    }


    // DELETE: api/CropListings/5
    // Farmers can delete only their own listings
    [Authorize(Roles = "Farmer")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteCropListing(int id)
    {
        var farmerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var deleted =
            await _cropListingService.DeleteCropListingAsync(
                id, farmerId);

        if (!deleted)
            return NotFound(new
            {
                message = "Crop listing not found or you do not own it."
            });

        return NoContent();
    }

    // BUYER: Search and filter available crop listings
  [HttpGet("search")]
[AllowAnonymous]
public async Task<IActionResult> Search(
    [FromQuery] string? cropName,
    [FromQuery] string? location,
    [FromQuery] decimal? minPrice,
    [FromQuery] decimal? maxPrice,
    [FromQuery] int page = 1,
    [FromQuery] int pageSize = 10)
{
    if (page < 1)
    {
        return BadRequest(new
        {
            message = "Page must be at least 1."
        });
    }

    if (pageSize < 1 || pageSize > 50)
    {
        return BadRequest(new
        {
            message = "Page size must be between 1 and 50."
        });
    }

    if (minPrice.HasValue && minPrice.Value < 0)
    {
        return BadRequest(new
        {
            message = "Minimum price cannot be negative."
        });
    }

    if (maxPrice.HasValue && maxPrice.Value < 0)
    {
        return BadRequest(new
        {
            message = "Maximum price cannot be negative."
        });
    }

    if (minPrice.HasValue &&
        maxPrice.HasValue &&
        minPrice.Value > maxPrice.Value)
    {
        return BadRequest(new
        {
            message = "Minimum price cannot be greater than maximum price."
        });
    }

    var results = await _cropListingService.SearchAsync(
        cropName,
        location,
        minPrice,
        maxPrice,
        page,
        pageSize);

    return Ok(results);
}

}
