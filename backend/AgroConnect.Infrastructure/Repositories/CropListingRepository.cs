
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Repositories;

public class CropListingRepository : ICropListingRepository
{
    private readonly ApplicationDbContext _context;

    public CropListingRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Create Crop Listing
    public async Task<CropListing> AddAsync(CropListing cropListing)
    {
        await _context.CropListings.AddAsync(cropListing);
        await _context.SaveChangesAsync();

        return cropListing;
    }

    // Get All Crop Listings with Category
    public async Task<IEnumerable<CropListing>> GetAllAsync()
    {
        return await _context.CropListings
            .AsNoTracking()
            .Include(c => c.CropCategory)
            .ToListAsync();
    }

    // Get Crop Listing By ID with Category
    public async Task<CropListing?> GetByIdAsync(int id)
    {
        return await _context.CropListings
            .Include(c => c.CropCategory)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    // Update Crop Listing
    public async Task<CropListing?> UpdateAsync(CropListing cropListing)
    {
        var existingListing = await _context.CropListings
            .Include(c => c.CropCategory)
            .FirstOrDefaultAsync(c => c.Id == cropListing.Id);

        if (existingListing == null)
        {
            return null;
        }

        existingListing.CropName = cropListing.CropName;
        existingListing.Description = cropListing.Description;
        existingListing.Quantity = cropListing.Quantity;
        existingListing.Unit = cropListing.Unit;
        existingListing.PricePerUnit = cropListing.PricePerUnit;
        existingListing.Location = cropListing.Location;

        // Update category relationship
        existingListing.CropCategoryId = cropListing.CropCategoryId;
        existingListing.CropCategory = cropListing.CropCategory;

        await _context.SaveChangesAsync();

        return existingListing;
    }

    // Delete Crop Listing
    public async Task<bool> DeleteAsync(int id)
    {
        var cropListing = await _context.CropListings
            .FirstOrDefaultAsync(c => c.Id == id);

        if (cropListing == null)
        {
            return false;
        }

        _context.CropListings.Remove(cropListing);
        await _context.SaveChangesAsync();

        return true;
    }

    // Search and Filter Crop Listings with Pagination
    public async Task<(IEnumerable<CropListing> Items, int TotalCount)> SearchAsync(
        string? cropName,
        string? location,
        decimal? minPrice,
        decimal? maxPrice,
        int page,
        int pageSize)
    {
        var query = _context.CropListings
            .AsNoTracking()
            .Include(c => c.CropCategory)
            .Where(c => c.IsActive && c.Status == "Available");

        // Filter by crop name
        if (!string.IsNullOrWhiteSpace(cropName))
        {
            query = query.Where(c =>
                c.CropName.Contains(cropName));
        }

        // Filter by location
        if (!string.IsNullOrWhiteSpace(location))
        {
            query = query.Where(c =>
                c.Location != null &&
                c.Location.Contains(location));
        }

        // Filter by minimum price
        if (minPrice.HasValue)
        {
            query = query.Where(c =>
                c.PricePerUnit >= minPrice.Value);
        }

        // Filter by maximum price
        if (maxPrice.HasValue)
        {
            query = query.Where(c =>
                c.PricePerUnit <= maxPrice.Value);
        }

        // Count matching records before pagination
        int totalCount = await query.CountAsync();

        // Calculate records to skip
        int skip = (page - 1) * pageSize;

        // Retrieve requested page
        var items = await query
            .OrderBy(c => c.PricePerUnit)
            .ThenBy(c => c.Id)
            .Skip(skip)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }
}
