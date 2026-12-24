
using System.Security.Claims;
using System.Text.Json;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Farmer")]
public class CropDiseaseController : ControllerBase
{
    private readonly ICropDiseaseService _cropDiseaseService;
    private readonly ICropDiseaseHistoryService _historyService;
    private readonly IWebHostEnvironment _environment;

    private readonly INotificationService _notificationService;
    private readonly ILogger<CropDiseaseController> _logger;

    private const long MaxFileSize = 10 * 1024 * 1024;

    private static readonly Dictionary<string, string> AllowedContentTypes = new()
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp"
    };

    private static readonly HashSet<string> SupportedCrops = new(
        StringComparer.Ordinal)
    {
        "Apple",
        "Blueberry",
        "Cherry_(including_sour)",
        "Corn_(maize)",
        "Grape",
        "Orange",
        "Peach",
        "Pepper,_bell",
        "Potato",
        "Raspberry",
        "Soybean",
        "Squash",
        "Strawberry",
        "Tomato"
    };

    public CropDiseaseController(
    ICropDiseaseService cropDiseaseService,
    ICropDiseaseHistoryService historyService,
    INotificationService notificationService,
    IWebHostEnvironment environment,
    ILogger<CropDiseaseController> logger)
    {
        _cropDiseaseService = cropDiseaseService;
        _historyService = historyService;
        _notificationService = notificationService;
        _environment = environment;
        _logger = logger;
    }

    [HttpPost("predict")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxFileSize)]
    public async Task<IActionResult> Predict(
        IFormFile file,
        [FromForm] string selectedCrop,
        CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "Please upload a crop leaf image." });

        if (file.Length > MaxFileSize)
            return BadRequest(new { message = "Image size must not exceed 10 MB." });

        if (!AllowedContentTypes.TryGetValue(file.ContentType, out var extension))
            return BadRequest(new { message = "Only JPG, PNG and WEBP images are supported." });

        if (string.IsNullOrWhiteSpace(selectedCrop) ||
            !SupportedCrops.Contains(selectedCrop))
        {
            return BadRequest(new
            {
                message = "Please select a valid supported crop."
            });
        }

        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(farmerId))
            return Unauthorized(new { message = "Farmer identity could not be verified." });

        string? savedImagePath = null;

        try
        {
            var originalFileName = Path.GetFileName(file.FileName);

            await using var imageStream = file.OpenReadStream();

            var result = await _cropDiseaseService.PredictAsync(
                imageStream,
                originalFileName,
                file.ContentType,
                selectedCrop,
                cancellationToken);

            var storedFileName = $"{Guid.NewGuid():N}{extension}";

            var webRootPath = _environment.WebRootPath
                ?? Path.Combine(_environment.ContentRootPath, "wwwroot");

            var uploadDirectory = Path.Combine(
                webRootPath, "uploads", "crop-disease");

            Directory.CreateDirectory(uploadDirectory);

            savedImagePath = Path.Combine(uploadDirectory, storedFileName);

            await using (var outputStream = new FileStream(
                savedImagePath,
                FileMode.CreateNew,
                FileAccess.Write,
                FileShare.None))
            {
                await file.CopyToAsync(outputStream, cancellationToken);
            }

            var imageUrl = $"/uploads/crop-disease/{storedFileName}";

            var topPredictionsJson = JsonSerializer.Serialize(
                result.TopPredictions);

            var savedPrediction = await _historyService.SavePredictionAsync(
     farmerId,
     originalFileName,
     imageUrl,
     result.SelectedCrop,
     result.PredictedCrop,
     result.CropMismatch,
     result.PredictedDisease,
     result.Confidence,
     topPredictionsJson,
     result.PredictionMargin,
     result.NeedsExpertReview,
     result.WarningMessage,
     cancellationToken);

            // Send a disease notification only for non-healthy predictions.
            bool isHealthy = result.PredictedDisease.Contains(
                "healthy",
                StringComparison.OrdinalIgnoreCase);

            if (!isHealthy)
            {
                try
                {
                    string title;
                    string message;

                    if (result.NeedsExpertReview)
                    {
                        title = "Crop Disease Review Recommended";

                        message =
                            $"The AI system identified a possible disease in your " +
                            $"{result.PredictedCrop} crop. " +
                            $"Predicted result: {result.PredictedDisease}. " +
                            $"Confidence: {result.Confidence:F2}%. " +
                            $"{result.WarningMessage} " +
                            "Please consult an agricultural expert before treatment.";
                    }
                    else
                    {
                        title = "Possible Crop Disease Detected";

                        message =
                            $"The AI system detected a possible disease in your " +
                            $"{result.PredictedCrop} crop. " +
                            $"Predicted result: {result.PredictedDisease}. " +
                            $"Confidence: {result.Confidence:F2}%. " +
                            $"{result.WarningMessage}";
                    }

                    await _notificationService.CreateAsync(
                        farmerId,
                        title,
                        message,
                        "Disease");
                }
                catch (Exception ex)
                {
                    // A notification failure must not fail a successful prediction.
                    _logger.LogError(
                        ex,
                        "Failed to create crop disease notification for farmer {FarmerId}.",
                        farmerId);
                }
            }

            return Ok(new
            {
                success = true,
                predictionId = savedPrediction.Id,
                filename = originalFileName,
                imageUrl,
                selectedCrop,
                prediction = result,
                message = "Crop disease prediction completed and saved successfully."
            });
        }
        catch (HttpRequestException)
        {
            DeleteSavedImage(savedImagePath);

            return StatusCode(
                StatusCodes.Status503ServiceUnavailable,
                new { message = "The AI prediction service is currently unavailable." });
        }
        catch (TaskCanceledException)
            when (!cancellationToken.IsCancellationRequested)
        {
            DeleteSavedImage(savedImagePath);

            return StatusCode(
                StatusCodes.Status504GatewayTimeout,
                new { message = "The AI prediction service took too long to respond." });
        }
        catch
        {
            DeleteSavedImage(savedImagePath);
            throw;
        }
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetHistory(
        CancellationToken cancellationToken)
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(farmerId))
            return Unauthorized(new { message = "Farmer identity could not be verified." });

        var history = await _historyService.GetFarmerHistoryAsync(
            farmerId, cancellationToken);

        var response = history.Select(p => new
        {
            p.Id,
            p.ImageFileName,
            p.ImageUrl,
            p.SelectedCrop,
            p.PredictedCrop,
            p.CropMismatch,
            p.PredictedDisease,
            p.Confidence,
            p.PredictionMargin,
            p.NeedsExpertReview,
            p.WarningMessage,
            TopPredictions = JsonSerializer.Deserialize<object>(
                p.TopPredictionsJson),
            p.CreatedAt
        });

        return Ok(response);
    }

    private static void DeleteSavedImage(string? imagePath)
    {
        if (imagePath != null && System.IO.File.Exists(imagePath))
            System.IO.File.Delete(imagePath);
    }
}
