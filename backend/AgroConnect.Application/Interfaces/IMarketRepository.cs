using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface IMarketRepository
{
    Task<Market> AddAsync(Market market);
    Task<IEnumerable<Market>> GetAllAsync();
    Task<Market?> GetByIdAsync(int id);
}
