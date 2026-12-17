
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Services;

public class CropDiseaseHistoryService : ICropDiseaseHistoryService
{
    private readonly ApplicationDbContext _context;

    public CropDiseaseHistoryService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<CropDiseasePrediction> SavePredictionAsync(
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
        CancellationToken cancellationToken = default)
    {
        var prediction = new CropDiseasePrediction
        {
            FarmerId = farmerId,
            ImageFileName = imageFileName,
            ImageUrl = imageUrl,
            SelectedCrop = selectedCrop,
            PredictedCrop = predictedCrop,
            CropMismatch = cropMismatch,
            PredictedDisease = predictedDisease,
            Confidence = confidence,
            TopPredictionsJson = topPredictionsJson,
            PredictionMargin = predictionMargin,
            NeedsExpertReview = needsExpertReview,
            WarningMessage = warningMessage,
            CreatedAt = DateTime.UtcNow
        };

        _context.CropDiseasePredictions.Add(prediction);

        await _context.SaveChangesAsync(cancellationToken);

        return prediction;
    }

    public async Task<List<CropDiseasePrediction>> GetFarmerHistoryAsync(
        string farmerId,
        CancellationToken cancellationToken = default)
    {
        return await _context.CropDiseasePredictions
            .AsNoTracking()
            .Where(p => p.FarmerId == farmerId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<CropDiseasePrediction?> GetPredictionByIdAsync(
        int predictionId,
        string farmerId)
    {
        return await _context.CropDiseasePredictions
            .AsNoTracking()
            .FirstOrDefaultAsync(p =>
                p.Id == predictionId &&
                p.FarmerId == farmerId);
    }
}
