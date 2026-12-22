
namespace AgroConnect.Application.DTOs.CropRecommendations;

public class CreateCropRecommendationRequest
{
    public string State { get; set; } = string.Empty;

    public string District { get; set; } = string.Empty;

    public string SoilType { get; set; } = string.Empty;

    public string Season { get; set; } = string.Empty;

    public decimal? SoilPH { get; set; }

    public decimal? Nitrogen { get; set; }

    public decimal? Phosphorus { get; set; }

    public decimal? Potassium { get; set; }

    public decimal? AverageTemperature { get; set; }

    public decimal? Rainfall { get; set; }
}
