
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface ICropDiseaseHistoryService
{
    Task<CropDiseasePrediction> SavePredictionAsync(
        string farmerId,
        string imageFileName,
        string imageUrl,
        string selectedCrop,
        string predictedCrop,
        bool cropMismatch,
        string predictedDisease,
        double confidence,
        string topPredictionsJson,
        double predictionMargin,
        bool needsExpertReview,
        string warningMessage,
        CancellationToken cancellationToken = default);

    Task<List<CropDiseasePrediction>> GetFarmerHistoryAsync(
        string farmerId,
        CancellationToken cancellationToken = default);

    Task<CropDiseasePrediction?> GetPredictionByIdAsync(
        int predictionId,
        string farmerId);
}
