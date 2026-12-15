using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface ICropDiseaseHistoryService
{
    Task<CropDiseasePrediction> SavePredictionAsync(
        string farmerId,
        string imageFileName,
        string imageUrl,
        string predictedDisease,
        double confidence,
        string topPredictionsJson,
        CancellationToken cancellationToken = default);

    Task<List<CropDiseasePrediction>> GetFarmerHistoryAsync(
        string farmerId,
        CancellationToken cancellationToken = default);
}