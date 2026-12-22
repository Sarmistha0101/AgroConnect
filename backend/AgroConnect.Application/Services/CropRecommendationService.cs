
using AgroConnect.Application.DTOs.CropRecommendations;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class CropRecommendationService : ICropRecommendationService
{
    private readonly ICropRecommendationRepository _repository;

    public CropRecommendationService(
        ICropRecommendationRepository repository)
    {
        _repository = repository;
    }

    private sealed record CropProfile(
        string Name,
        string[] SoilTypes,
        string[] Seasons,
        decimal MinTemperature,
        decimal MaxTemperature,
        decimal MinRainfall,
        decimal MaxRainfall);

    // Initial educational crop suitability rules.
    private static readonly List<CropProfile> CropProfiles = new()
    {
        new(
            "Rice",
            new[] { "clay", "loamy", "clay loam" },
            new[] { "Kharif" },
            20, 35, 100, 250),

        new(
            "Wheat",
            new[] { "loamy", "clay", "clay loam" },
            new[] { "Rabi" },
            10, 25, 30, 100),

        new(
            "Maize",
            new[] { "loamy", "sandy loam", "clay loam" },
            new[] { "Kharif", "Rabi" },
            18, 32, 50, 100),

        new(
            "Cotton",
            new[] { "black", "loamy", "clay loam" },
            new[] { "Kharif" },
            21, 35, 50, 100),

        new(
            "Groundnut",
            new[] { "sandy", "sandy loam", "loamy" },
            new[] { "Kharif", "Rabi" },
            20, 30, 50, 100),

        new(
            "Chickpea",
            new[] { "loamy", "black", "clay loam" },
            new[] { "Rabi" },
            15, 30, 30, 60),

        new(
            "Pearl Millet",
            new[] { "sandy", "sandy loam", "loamy" },
            new[] { "Kharif" },
            25, 35, 25, 75),

        new(
            "Soybean",
            new[] { "black", "loamy", "clay loam" },
            new[] { "Kharif" },
            20, 32, 60, 120),

        new(
            "Mustard",
            new[] { "loamy", "sandy loam" },
            new[] { "Rabi" },
            10, 25, 25, 60)
    };

    public async Task<CropRecommendationResponse>
        CreateRecommendationAsync(
            string farmerId,
            CreateCropRecommendationRequest request)
    {
        ValidateRequest(farmerId, request);

        var scoredCrops = CropProfiles
            .Select(profile => ScoreCrop(profile, request))
            .OrderByDescending(result => result.Score)
            .ThenBy(result => result.Profile.Name)
            .Take(5)
            .ToList();

        var recommendation = new CropRecommendation
        {
            FarmerId = farmerId,
            State = request.State.Trim(),
            District = request.District.Trim(),
            SoilType = request.SoilType.Trim(),
            Season = request.Season.Trim(),

            SoilPH = request.SoilPH,
            Nitrogen = request.Nitrogen,
            Phosphorus = request.Phosphorus,
            Potassium = request.Potassium,

            AverageTemperature = request.AverageTemperature,
            Rainfall = request.Rainfall,

            RecommendationMethod = "RuleBased",
            CreatedAt = DateTime.UtcNow,

            Recommendations = scoredCrops
                .Select((result, index) =>
                    new CropRecommendationItem
                    {
                        CropName = result.Profile.Name,
                        SuitabilityScore = result.Score,
                        Rank = index + 1,
                        Explanation = result.Explanation
                    })
                .ToList()
        };

        var created = await _repository.CreateAsync(recommendation);

        return MapToResponse(created);
    }

    public async Task<List<CropRecommendationResponse>>
        GetMyRecommendationsAsync(string farmerId)
    {
        var recommendations =
            await _repository.GetByFarmerIdAsync(farmerId);

        return recommendations
            .Select(MapToResponse)
            .ToList();
    }

    public async Task<CropRecommendationResponse?>
        GetRecommendationByIdAsync(int id, string farmerId)
    {
        var recommendation =
            await _repository.GetByIdAsync(id, farmerId);

        return recommendation == null
            ? null
            : MapToResponse(recommendation);
    }

    private static (
        CropProfile Profile,
        decimal Score,
        string Explanation)
        ScoreCrop(
            CropProfile profile,
            CreateCropRecommendationRequest request)
    {
        decimal earned = 0;
        decimal possible = 0;

        var reasons = new List<string>();

        // Soil suitability: 35%
        possible += 35;

        if (profile.SoilTypes.Contains(
            Normalize(request.SoilType)))
        {
            earned += 35;
            reasons.Add("Soil type is suitable.");
        }
        else
        {
            reasons.Add("Soil type is not an exact match.");
        }

        // Season suitability: 35%
        possible += 35;

        if (profile.Seasons.Contains(
            Normalize(request.Season),
            StringComparer.OrdinalIgnoreCase))
        {
            earned += 35;
            reasons.Add("Growing season is suitable.");
        }
        else
        {
            reasons.Add("Growing season is not suitable.");
        }

        // Temperature suitability: 15%
        if (request.AverageTemperature.HasValue)
        {
            possible += 15;

            if (request.AverageTemperature.Value >=
                    profile.MinTemperature &&
                request.AverageTemperature.Value <=
                    profile.MaxTemperature)
            {
                earned += 15;
                reasons.Add("Temperature is within the preferred range.");
            }
            else
            {
                reasons.Add("Temperature is outside the preferred range.");
            }
        }
        else
        {
            reasons.Add("Temperature was not provided.");
        }

        // Rainfall suitability: 15%
        if (request.Rainfall.HasValue)
        {
            possible += 15;

            if (request.Rainfall.Value >= profile.MinRainfall &&
                request.Rainfall.Value <= profile.MaxRainfall)
            {
                earned += 15;
                reasons.Add("Rainfall is within the preferred range.");
            }
            else
            {
                reasons.Add("Rainfall is outside the preferred range.");
            }
        }
        else
        {
            reasons.Add("Rainfall was not provided.");
        }

        decimal score = Math.Round(
            earned / possible * 100,
            2);

        return (profile, score, string.Join(" ", reasons));
    }

    private static string Normalize(string value)
    {
        return value.Trim()
            .ToLowerInvariant()
            .Replace("-", " ");
    }

    private static void ValidateRequest(
        string farmerId,
        CreateCropRecommendationRequest request)
    {
        if (string.IsNullOrWhiteSpace(farmerId))
            throw new ArgumentException("Farmer ID is required.");

        ArgumentNullException.ThrowIfNull(request);

        if (string.IsNullOrWhiteSpace(request.State) ||
            string.IsNullOrWhiteSpace(request.District) ||
            string.IsNullOrWhiteSpace(request.SoilType) ||
            string.IsNullOrWhiteSpace(request.Season))
        {
            throw new ArgumentException(
                "State, district, soil type and season are required.");
        }

        if (request.State.Length > 100 ||
            request.District.Length > 100 ||
            request.SoilType.Length > 100 ||
            request.Season.Length > 50)
        {
            throw new ArgumentException(
                "One or more input fields exceed the allowed length.");
        }

        if (request.SoilPH is < 0 or > 14)
            throw new ArgumentException("Soil pH must be between 0 and 14.");

        if (request.Nitrogen is < 0 ||
            request.Phosphorus is < 0 ||
            request.Potassium is < 0)
        {
            throw new ArgumentException(
                "Soil nutrient values cannot be negative.");
        }

        if (request.AverageTemperature is < -10 or > 60)
            throw new ArgumentException(
                "Temperature must be between -10 and 60 Celsius.");

        if (request.Rainfall is < 0 or > 5000)
            throw new ArgumentException(
                "Rainfall must be between 0 and 5000 mm.");
    }

    private static CropRecommendationResponse MapToResponse(
        CropRecommendation recommendation)
    {
        return new CropRecommendationResponse
        {
            Id = recommendation.Id,
            State = recommendation.State,
            District = recommendation.District,
            SoilType = recommendation.SoilType,
            Season = recommendation.Season,
            RecommendationMethod = recommendation.RecommendationMethod,
            CreatedAt = recommendation.CreatedAt,

            Recommendations = recommendation.Recommendations
                .OrderBy(item => item.Rank)
                .Select(item => new CropRecommendationItemResponse
                {
                    Id = item.Id,
                    CropName = item.CropName,
                    SuitabilityScore = item.SuitabilityScore,
                    Rank = item.Rank,
                    Explanation = item.Explanation
                })
                .ToList()
        };
    }
}
