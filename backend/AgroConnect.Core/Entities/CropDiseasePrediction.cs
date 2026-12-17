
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

    // Crop selected by the farmer.
    // Nullable to support existing history records.
    public string? SelectedCrop { get; set; }

    // Crop identified by the AI model.
    // Nullable to support existing history records.
    public string? PredictedCrop { get; set; }

    // Whether the farmer-selected crop differs from the AI crop.
    // Nullable to support existing history records.
    public bool? CropMismatch { get; set; }

    // Disease predicted by the AI model
    public string PredictedDisease { get; set; } = string.Empty;

    // AI model confidence percentage
    public double Confidence { get; set; }

    // Stores the top predictions as JSON
    public string TopPredictionsJson { get; set; } = "[]";

    // Difference between the first and second prediction scores
    public double? PredictionMargin { get; set; }

    // Whether the prediction requires agricultural expert review
    public bool? NeedsExpertReview { get; set; }

    // Explanation shown to the farmer
    public string? WarningMessage { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
