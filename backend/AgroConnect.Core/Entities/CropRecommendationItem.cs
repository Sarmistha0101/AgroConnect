
namespace AgroConnect.Core.Entities;

public class CropRecommendationItem
{
    public int Id { get; set; }

    public int CropRecommendationId { get; set; }

    public CropRecommendation? CropRecommendation { get; set; }

    public string CropName { get; set; } = string.Empty;

    // Suitability score from 0 to 100
    public decimal SuitabilityScore { get; set; }

    public int Rank { get; set; }

    public string Explanation { get; set; } = string.Empty;
}
