using AgroConnect.Application.DTOs.PriceAlerts;

namespace AgroConnect.Application.Interfaces;

public interface IPriceAlertService
{
    Task<PriceAlertResponse> CreateAsync(
        CreatePriceAlertRequest request,
        string farmerId);

    Task<IEnumerable<PriceAlertResponse>> GetMyAlertsAsync(
        string farmerId);

    Task<bool> DeactivateAsync(
        int id,
        string farmerId);
}
