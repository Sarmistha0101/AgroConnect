

using AgroConnect.Application.DTOs.CropRecommendations;

namespace AgroConnect.Application.Interfaces;

public interface ICropRecommendationService
{
    Task<CropRecommendationResponse> CreateRecommendationAsync(
        string farmerId,
        CreateCropRecommendationRequest request);

    Task<List<CropRecommendationResponse>> GetMyRecommendationsAsync(
        string farmerId);

    Task<CropRecommendationResponse?> GetRecommendationByIdAsync(
        int id,
        string farmerId);
}
