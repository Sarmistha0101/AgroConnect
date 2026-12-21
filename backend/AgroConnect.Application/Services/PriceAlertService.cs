using AgroConnect.Application.DTOs.PriceAlerts;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class PriceAlertService : IPriceAlertService
{
    private readonly IPriceAlertRepository _repository;

    public PriceAlertService(IPriceAlertRepository repository)
    {
        _repository = repository;
    }

    public async Task<PriceAlertResponse> CreateAsync(
        CreatePriceAlertRequest request,
        string farmerId)
    {
        if (string.IsNullOrWhiteSpace(farmerId))
        {
            throw new ArgumentException("Farmer identity is required.");
        }

        if (request.CropCategoryId <= 0)
        {
            throw new ArgumentException("A valid crop category is required.");
        }

        if (request.TargetPrice <= 0)
        {
            throw new ArgumentException(
                "Target price must be greater than zero.");
        }

        var condition = request.Condition.Trim();

        if (condition != "AtOrAbove" &&
            condition != "AtOrBelow")
        {
            throw new ArgumentException(
                "Condition must be AtOrAbove or AtOrBelow.");
        }

        var alert = new PriceAlert
        {
            FarmerId = farmerId,
            CropCategoryId = request.CropCategoryId,
            TargetPrice = request.TargetPrice,
            Condition = condition,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var created = await _repository.AddAsync(alert);

        var savedAlert = await _repository.GetByIdAsync(created.Id);

        if (savedAlert == null)
        {
            throw new InvalidOperationException(
                "The saved price alert could not be retrieved.");
        }

        return MapAlert(savedAlert);
    }

    public async Task<IEnumerable<PriceAlertResponse>> GetMyAlertsAsync(
        string farmerId)
    {
        var alerts = await _repository.GetByFarmerIdAsync(farmerId);

        return alerts.Select(MapAlert);
    }

    public async Task<bool> DeactivateAsync(
        int id,
        string farmerId)
    {
        var alert = await _repository.GetByIdAsync(id);

        if (alert == null || alert.FarmerId != farmerId)
        {
            return false;
        }

        if (!alert.IsActive)
        {
            return true;
        }

        alert.IsActive = false;

        await _repository.UpdateAsync(alert);

        return true;
    }

    private static PriceAlertResponse MapAlert(PriceAlert alert)
    {
        return new PriceAlertResponse
        {
            Id = alert.Id,
            CropCategoryId = alert.CropCategoryId,
            CropName = alert.CropCategory.Name,
            TargetPrice = alert.TargetPrice,
            Condition = alert.Condition,
            IsActive = alert.IsActive,
            CreatedAt = alert.CreatedAt,
            TriggeredAt = alert.TriggeredAt
        };
    }
}
