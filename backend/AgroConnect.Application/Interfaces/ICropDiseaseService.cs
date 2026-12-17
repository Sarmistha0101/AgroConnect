
using AgroConnect.Application.DTOs.CropDisease;

namespace AgroConnect.Application.Interfaces;

public interface ICropDiseaseService
{
    Task<CropDiseasePredictionResponse> PredictAsync(
        Stream imageStream,
        string fileName,
        string contentType,
        string selectedCrop,
        CancellationToken cancellationToken = default);
}
