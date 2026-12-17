
namespace AgroConnect.Application.DTOs.CropDisease;

public class CropDiseasePredictionResponse
{
    // Crop selected by the farmer.
    public string SelectedCrop { get; set; } = string.Empty;

    // Crop identified by the AI model.
    public string PredictedCrop { get; set; } = string.Empty;

    // True when the farmer-selected crop differs from the AI crop.
    public bool CropMismatch { get; set; }

    // Original AI disease prediction.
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
