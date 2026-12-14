
namespace AgroConnect.Application.DTOs.CropDisease;

public class CropDiseasePredictionResponse
{
    public string PredictedDisease { get; set; } = string.Empty;

    public double Confidence { get; set; }

    public List<CropDiseaseTopPrediction> TopPredictions { get; set; } = new();
}

public class CropDiseaseTopPrediction
{
    public string Disease { get; set; } = string.Empty;

    public double Confidence { get; set; }
}
