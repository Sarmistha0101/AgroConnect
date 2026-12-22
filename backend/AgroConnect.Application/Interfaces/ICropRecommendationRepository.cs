
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface ICropRecommendationRepository
{
    Task<CropRecommendation> CreateAsync(
        CropRecommendation recommendation);

    Task<List<CropRecommendation>> GetByFarmerIdAsync(
        string farmerId);

    Task<CropRecommendation?> GetByIdAsync(
        int id,
        string farmerId);
}
