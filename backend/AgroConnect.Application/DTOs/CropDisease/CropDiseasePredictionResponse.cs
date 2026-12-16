
namespace AgroConnect.Application.DTOs.CropDisease;

public class CropDiseasePredictionResponse
{
    public string PredictedDisease { get; set; } = string.Empty;

    public double Confidence { get; set; }

    public List<CropDiseaseTopPrediction> TopPredictions { get; set; } = new();

    // Difference between the top two prediction confidence scores.
    public double PredictionMargin { get; set; }

    // Indicates whether the prediction needs additional expert review.
    public bool NeedsExpertReview { get; set; }

    // Explanation displayed to the farmer.
    public string WarningMessage { get; set; } = string.Empty;
}

public class CropDiseaseTopPrediction
{
    public string Disease { get; set; } = string.Empty;

    public double Confidence { get; set; }
}
