using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface IMarketPriceRepository
{
    Task<MarketPrice> AddAsync(MarketPrice marketPrice);

    Task<IEnumerable<MarketPrice>> GetAllAsync();

    Task<MarketPrice?> GetByIdAsync(int id);

    Task<IEnumerable<MarketPrice>> GetByFiltersAsync(
        int? cropCategoryId,
        int? marketId,
        string? state,
        string? district,
        DateTime? fromDate,
        DateTime? toDate);
}
