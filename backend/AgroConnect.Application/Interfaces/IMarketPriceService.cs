using AgroConnect.Application.DTOs.MarketPrices;

namespace AgroConnect.Application.Interfaces;

public interface IMarketPriceService
{
    Task<MarketResponse> CreateMarketAsync(
        CreateMarketRequest request);

    Task<IEnumerable<MarketResponse>> GetMarketsAsync();

    Task<MarketPriceResponse> CreatePriceAsync(
        CreateMarketPriceRequest request);

    Task<IEnumerable<MarketPriceResponse>> GetPricesAsync(
        int? cropCategoryId,
        int? marketId,
        string? state,
        string? district,
        DateTime? fromDate,
        DateTime? toDate);
}
