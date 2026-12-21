using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class MarketRepository : IMarketRepository
{
    private readonly ApplicationDbContext _context;

    public MarketRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Market> AddAsync(Market market)
    {
        await _context.Markets.AddAsync(market);
        await _context.SaveChangesAsync();

        return market;
    }

    public async Task<IEnumerable<Market>> GetAllAsync()
    {
        return await _context.Markets
            .AsNoTracking()
            .Where(m => m.IsActive)
            .OrderBy(m => m.State)
            .ThenBy(m => m.District)
            .ThenBy(m => m.Name)
            .ToListAsync();
    }

    public async Task<Market?> GetByIdAsync(int id)
    {
        return await _context.Markets
            .FirstOrDefaultAsync(m => m.Id == id);
    }
}
