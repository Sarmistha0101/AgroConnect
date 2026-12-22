
namespace AgroConnect.Application.DTOs.CropRecommendations;

public class CropRecommendationResponse
{
    public int Id { get; set; }

    public string State { get; set; } = string.Empty;

    public string District { get; set; } = string.Empty;

    public string SoilType { get; set; } = string.Empty;

    public string Season { get; set; } = string.Empty;

    public string RecommendationMethod { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }

    public List<CropRecommendationItemResponse> Recommendations { get; set; }  = new();
}
