
namespace AgroConnect.Application.DTOs.CropRecommendations;

public class CropRecommendationItemResponse
{
    public int Id { get; set; }

    public string CropName { get; set; } = string.Empty;

    public decimal SuitabilityScore { get; set; }

    public int Rank { get; set; }

    public string Explanation { get; set; } = string.Empty;
}
