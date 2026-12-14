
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

    private const long MaxFileSize = 10 * 1024 * 1024;

    private static readonly string[] AllowedContentTypes =
    {
        "image/jpeg",
        "image/png",
        "image/webp"
    };

    public CropDiseaseController(
        ICropDiseaseService cropDiseaseService)
    {
        _cropDiseaseService = cropDiseaseService;
    }

    [HttpPost("predict")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxFileSize)]
    public async Task<IActionResult> Predict(
        IFormFile file,
        CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new
            {
                message = "Please upload a crop leaf image."
            });
        }

        if (file.Length > MaxFileSize)
        {
            return BadRequest(new
            {
                message = "Image size must not exceed 10 MB."
            });
        }

        if (!AllowedContentTypes.Contains(file.ContentType))
        {
            return BadRequest(new
            {
                message = "Only JPG, PNG and WEBP images are supported."
            });
        }

        try
        {
            await using var imageStream = file.OpenReadStream();

            var result = await _cropDiseaseService.PredictAsync(
                imageStream,
                Path.GetFileName(file.FileName),
                file.ContentType,
                cancellationToken);

            return Ok(new
            {
                success = true,
                filename = Path.GetFileName(file.FileName),
                prediction = result,
                message = "Crop disease prediction completed."
            });
        }
        catch (HttpRequestException)
        {
            return StatusCode(
                StatusCodes.Status503ServiceUnavailable,
                new
                {
                    message = "The AI prediction service is currently unavailable."
                });
        }
        catch (TaskCanceledException)
            when (!cancellationToken.IsCancellationRequested)
        {
            return StatusCode(
                StatusCodes.Status504GatewayTimeout,
                new
                {
                    message = "The AI prediction service took too long to respond."
                });
        }
    }
}
