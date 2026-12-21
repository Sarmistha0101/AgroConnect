using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class MarketPriceRepository : IMarketPriceRepository
{
    private readonly ApplicationDbContext _context;

    public MarketPriceRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<MarketPrice> AddAsync(MarketPrice marketPrice)
    {
        await _context.MarketPrices.AddAsync(marketPrice);
        await _context.SaveChangesAsync();

        return marketPrice;
    }

    public async Task<IEnumerable<MarketPrice>> GetAllAsync()
    {
        return await _context.MarketPrices
            .Include(p => p.Market)
            .Include(p => p.CropCategory)
            .AsNoTracking()
            .OrderByDescending(p => p.ArrivalDate)
            .ToListAsync();
    }

    public async Task<MarketPrice?> GetByIdAsync(int id)
    {
        return await _context.MarketPrices
            .Include(p => p.Market)
            .Include(p => p.CropCategory)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<IEnumerable<MarketPrice>> GetByFiltersAsync(
        int? cropCategoryId,
        int? marketId,
        string? state,
        string? district,
        DateTime? fromDate,
        DateTime? toDate)
    {
        var query = _context.MarketPrices
            .Include(p => p.Market)
            .Include(p => p.CropCategory)
            .AsNoTracking()
            .AsQueryable();

        if (cropCategoryId.HasValue)
        {
            query = query.Where(
                p => p.CropCategoryId == cropCategoryId.Value);
        }

        if (marketId.HasValue)
        {
            query = query.Where(
                p => p.MarketId == marketId.Value);
        }

        if (!string.IsNullOrWhiteSpace(state))
        {
            query = query.Where(
                p => p.Market.State == state);
        }

        if (!string.IsNullOrWhiteSpace(district))
        {
            query = query.Where(
                p => p.Market.District == district);
        }

        if (fromDate.HasValue)
        {
            query = query.Where(
                p => p.ArrivalDate >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(
                p => p.ArrivalDate < toDate.Value.Date.AddDays(1));
        }

        return await query
            .OrderByDescending(p => p.ArrivalDate)
            .ToListAsync();
    }
}
