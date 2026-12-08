
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class CropCategoryRepository : ICropCategoryRepository
{
    private readonly ApplicationDbContext _context;

    public CropCategoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Create a new category
    public async Task<CropCategory> AddAsync(CropCategory category)
    {
        await _context.CropCategories.AddAsync(category);

        await _context.SaveChangesAsync();

        return category;
    }

    // Get all active categories
    public async Task<IEnumerable<CropCategory>> GetAllAsync()
    {
        return await _context.CropCategories
            .AsNoTracking()
            .Where(c => c.IsActive)
            .OrderBy(c => c.Name)
            .ToListAsync();
    }

    // Get category by ID
    public async Task<CropCategory?> GetByIdAsync(int id)
    {
        return await _context.CropCategories
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    // Update category
    public async Task UpdateAsync(CropCategory category)
    {
        _context.CropCategories.Update(category);

        await _context.SaveChangesAsync();
    }

    // Soft delete category
    public async Task DeleteAsync(CropCategory category)
    {
        category.IsActive = false;

        await _context.SaveChangesAsync();
    }
}
