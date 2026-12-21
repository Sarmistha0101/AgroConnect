using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class PriceAlertRepository : IPriceAlertRepository
{
    private readonly ApplicationDbContext _context;

    public PriceAlertRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<PriceAlert> AddAsync(PriceAlert priceAlert)
    {
        await _context.PriceAlerts.AddAsync(priceAlert);
        await _context.SaveChangesAsync();

        return priceAlert;
    }

    public async Task<IEnumerable<PriceAlert>> GetByFarmerIdAsync(
        string farmerId)
    {
        return await _context.PriceAlerts
            .Include(a => a.CropCategory)
            .AsNoTracking()
            .Where(a => a.FarmerId == farmerId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();
    }

    public async Task<PriceAlert?> GetByIdAsync(int id)
    {
        return await _context.PriceAlerts
            .Include(a => a.CropCategory)
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    public async Task<PriceAlert?> UpdateAsync(
        PriceAlert priceAlert)
    {
        var existingAlert = await _context.PriceAlerts
            .FirstOrDefaultAsync(a => a.Id == priceAlert.Id);

        if (existingAlert == null)
        {
            return null;
        }

        existingAlert.IsActive = priceAlert.IsActive;
        existingAlert.TriggeredAt = priceAlert.TriggeredAt;

        await _context.SaveChangesAsync();

        return existingAlert;
    }

    
public async Task<IEnumerable<PriceAlert>> GetActiveByCropCategoryIdAsync(
    int cropCategoryId)
{
    return await _context.PriceAlerts
        .Include(a => a.CropCategory)
        .Where(a =>
            a.CropCategoryId == cropCategoryId &&
            a.IsActive)
        .ToListAsync();
}

}

