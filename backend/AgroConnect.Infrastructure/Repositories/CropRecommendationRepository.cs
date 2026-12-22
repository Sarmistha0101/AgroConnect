
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class CropRecommendationRepository : ICropRecommendationRepository
{
    private readonly ApplicationDbContext _context;

    public CropRecommendationRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Save a new crop recommendation with its recommended crops
    public async Task<CropRecommendation> CreateAsync(CropRecommendation recommendation)
    {
        await _context.CropRecommendations.AddAsync(recommendation);

        await _context.SaveChangesAsync();

        return recommendation;
    }

    // Get all recommendations created by a particular farmer
    public async Task<List<CropRecommendation>> GetByFarmerIdAsync(string farmerId)
    {
        return await _context.CropRecommendations
            .Include(r => r.Recommendations)
            .Where(r => r.FarmerId == farmerId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    // Get one recommendation belonging to a particular farmer
    public async Task<CropRecommendation?> GetByIdAsync(int id,string farmerId)
    {
        return await _context.CropRecommendations
            .Include(r => r.Recommendations)
            .FirstOrDefaultAsync(r =>
                r.Id == id &&
                r.FarmerId == farmerId);
    }
}
