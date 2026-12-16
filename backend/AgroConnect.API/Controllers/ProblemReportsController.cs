
using System.Security.Claims;
using AgroConnect.Application.DTOs.ProblemReports;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProblemReportsController : ControllerBase
{
    private readonly IProblemReportService _problemReportService;
    private readonly IWebHostEnvironment _environment;

    public ProblemReportsController(
        IProblemReportService problemReportService,
        IWebHostEnvironment environment)
    {
        _problemReportService = problemReportService;
        _environment = environment;
    }

    // Farmer: Submit a new farming problem
    [HttpPost]
    [Authorize(Roles = "Farmer")]
    public async Task<IActionResult> Create(
        CreateProblemReportRequest request)
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var result = await _problemReportService.CreateAsync(
            request, farmerId);

        return Ok(result);
    }

// Farmer: Request an agricultural expert review for an AI prediction
[HttpPost("crop-disease-review/{predictionId:int}")]
[Authorize(Roles = "Farmer")]
public async Task<IActionResult> RequestCropDiseaseReview(
    int predictionId)
{
    var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (string.IsNullOrEmpty(farmerId))
        return Unauthorized();

    if (predictionId <= 0)
    {
        return BadRequest(new
        {
            message = "Invalid crop disease prediction ID."
        });
    }

    var result = await _problemReportService.CreateAiReviewAsync(
        predictionId,
        farmerId);

    if (result == null)
    {
        return NotFound(new
        {
            message = "Prediction not found, does not belong to you, or an expert review has already been requested."
        });
    }

    return Ok(new
    {
        message = "Agricultural expert review requested successfully.",
        report = result
    });
}

    // Farmer: View their own reports
    [HttpGet("my-reports")]
    [Authorize(Roles = "Farmer")]
    public async Task<IActionResult> GetMyReports()
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var reports = await _problemReportService.GetMyReportsAsync(
            farmerId);

        return Ok(reports);
    }

    // Agricultural Expert: View reports
    [HttpGet("expert-reports")]
    [Authorize(Roles = "AgriculturalExpert")]
    public async Task<IActionResult> GetExpertReports()
    {
        var expertId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(expertId))
            return Unauthorized();

        var reports = await _problemReportService.GetExpertReportsAsync(
            expertId);

        return Ok(reports);
    }

    // Agricultural Expert: Respond to a report
    [HttpPut("{id:int}/respond")]
    [Authorize(Roles = "AgriculturalExpert")]
    public async Task<IActionResult> Respond(
        int id,
        UpdateProblemReportRequest request)
    {
        var expertId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(expertId))
            return Unauthorized();

        try
        {
            var result = await _problemReportService.UpdateAsync(
                id, request, expertId);

            if (result == null)
            {
                return NotFound(new
                {
                    message = "Problem report not found or assigned to another expert."
                });
            }

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Farmer: Upload an image for their problem report
    [HttpPost("{id:int}/image")]
    [Authorize(Roles = "Farmer")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<IActionResult> UploadProblemReportImage(
        int id,
        IFormFile image)
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        if (image == null || image.Length == 0)
        {
            return BadRequest(new
            {
                message = "Please select an image."
            });
        }

        if (image.Length > 5 * 1024 * 1024)
        {
            return BadRequest(new
            {
                message = "Image size cannot exceed 5 MB."
            });
        }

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

        var allowedContentTypes = new[]
        {
            "image/jpeg",
            "image/png",
            "image/webp"
        };

        if (!allowedContentTypes.Contains(
            image.ContentType.ToLowerInvariant()))
        {
            return BadRequest(new
            {
                message = "Invalid image content type."
            });
        }

        var webRoot = _environment.WebRootPath ??
            Path.Combine(_environment.ContentRootPath, "wwwroot");

        var uploadFolder = Path.Combine(
            webRoot,
            "uploads",
            "problem-reports");

        Directory.CreateDirectory(uploadFolder);

        var fileName = $"{Guid.NewGuid()}{extension}";
        var filePath = Path.Combine(uploadFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await image.CopyToAsync(stream);
        }

        var imageUrl = $"/uploads/problem-reports/{fileName}";

        try
        {
            var updatedReport = await _problemReportService.UpdateImageAsync(
                id,
                imageUrl,
                farmerId);

            if (updatedReport == null)
            {
                System.IO.File.Delete(filePath);

                return NotFound(new
                {
                    message = "Problem report not found or you do not own this report."
                });
            }

            return Ok(new
            {
                message = "Problem report image uploaded successfully.",
                imageUrl = updatedReport.ImageUrl,
                report = updatedReport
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
}
