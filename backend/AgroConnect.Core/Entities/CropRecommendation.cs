
namespace AgroConnect.Core.Entities;

public class CropRecommendation
{
    public int Id { get; set; }

    // Farmer who requested the recommendation
    public string FarmerId { get; set; } = string.Empty;

    // Location information
    public string State { get; set; } = string.Empty;
    public string District { get; set; } = string.Empty;

    // Agricultural conditions
    public string SoilType { get; set; } = string.Empty;
    public string Season { get; set; } = string.Empty;

    // Optional soil measurements
    public decimal? SoilPH { get; set; }
    public decimal? Nitrogen { get; set; }
    public decimal? Phosphorus { get; set; }
    public decimal? Potassium { get; set; }

    // Optional climate information
    public decimal? AverageTemperature { get; set; }
    public decimal? Rainfall { get; set; }

    // RuleBased initially; AIBased in the future
    public string RecommendationMethod { get; set; } = "RuleBased";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Recommended crops
    public ICollection<CropRecommendationItem> Recommendations { get; set; }
        = new List<CropRecommendationItem>();
}
