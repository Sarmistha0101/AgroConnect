
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface IPriceAlertRepository
{
    Task<PriceAlert> AddAsync(PriceAlert priceAlert);

    Task<IEnumerable<PriceAlert>> GetByFarmerIdAsync(
        string farmerId);

    Task<PriceAlert?> GetByIdAsync(int id);

    Task<PriceAlert?> UpdateAsync(PriceAlert priceAlert);

    Task<IEnumerable<PriceAlert>> GetActiveByCropCategoryIdAsync(
        int cropCategoryId);
}


