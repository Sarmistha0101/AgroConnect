using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class CategoryRepository : ICategoryRepository
{
    private readonly ApplicationDbContext _context;

    public CategoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ProductCategory> AddAsync(ProductCategory category)
    {
        await _context.ProductCategories.AddAsync(category);

        await _context.SaveChangesAsync();

        return category;
    }

    public async Task<IEnumerable<ProductCategory>> GetAllAsync()
    {
        return await _context.ProductCategories
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<ProductCategory?> GetByIdAsync(int id)
    {
        return await _context.ProductCategories
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<ProductCategory?> UpdateAsync(ProductCategory category)
{
    var existingCategory = await _context.ProductCategories
        .FirstOrDefaultAsync(c => c.Id == category.Id);

    if (existingCategory == null)
    {
        return null;
    }

    existingCategory.Name = category.Name;
    existingCategory.Description = category.Description;

    await _context.SaveChangesAsync();

    return existingCategory;
}
public async Task<bool> DeleteAsync(int id)
{
    var category = await _context.ProductCategories
        .FirstOrDefaultAsync(c => c.Id == id);

    if (category == null)
    {
        return false;
    }

    _context.ProductCategories.Remove(category);

    await _context.SaveChangesAsync();

    return true;
}
}