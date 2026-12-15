
namespace AgroConnect.Core.Entities;

public class CropDiseasePrediction
{
    public int Id { get; set; }

    // Farmer who requested the prediction
    public string FarmerId { get; set; } = string.Empty;

    // Original uploaded image filename
    public string ImageFileName { get; set; } = string.Empty;

    // Relative URL of the saved crop leaf image
    public string ImageUrl { get; set; } = string.Empty;

    // Disease predicted by the AI model
    public string PredictedDisease { get; set; } = string.Empty;

    // AI model confidence percentage
    public double Confidence { get; set; }

    // Stores the top predictions as JSON
    public string TopPredictionsJson { get; set; } = "[]";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
