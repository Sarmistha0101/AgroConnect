
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using AgroConnect.Application.DTOs.AdminCropListings;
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

    // Get listings belonging to a specific farmer
    public async Task<IEnumerable<CropListing>> GetByFarmerIdAsync(
        string farmerId)
    {
        return await _context.CropListings
            .AsNoTracking()
            .Include(c => c.CropCategory)
            .Where(c => c.FarmerId == farmerId)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();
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
    existingListing.ImageUrl = cropListing.ImageUrl;
    existingListing.Status = cropListing.Status;
    existingListing.IsActive = cropListing.IsActive;
    existingListing.CropCategoryId = cropListing.CropCategoryId;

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

        if (!string.IsNullOrWhiteSpace(cropName))
        {
            query = query.Where(c =>
                c.CropName.Contains(cropName));
        }

        if (!string.IsNullOrWhiteSpace(location))
        {
            query = query.Where(c =>
                c.Location != null &&
                c.Location.Contains(location));
        }

        if (minPrice.HasValue)
        {
            query = query.Where(c =>
                c.PricePerUnit >= minPrice.Value);
        }

        if (maxPrice.HasValue)
        {
            query = query.Where(c =>
                c.PricePerUnit <= maxPrice.Value);
        }

        int totalCount = await query.CountAsync();

        int skip = (page - 1) * pageSize;

        var items = await query
            .OrderBy(c => c.PricePerUnit)
            .ThenBy(c => c.Id)
            .Skip(skip)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
        
    }

    // Get all crop listings for Admin with search and active status filter
public async Task<IEnumerable<AdminCropListingResponse>> GetAllForAdminAsync(
    string? search,
    bool? isActive)
{
    var query =
        from listing in _context.CropListings.AsNoTracking()
        join farmer in _context.Users.AsNoTracking()
            on listing.FarmerId equals farmer.Id
        select new
        {
            Listing = listing,
            Farmer = farmer
        };

    // Search by crop name, farmer name or farmer email
    if (!string.IsNullOrWhiteSpace(search))
    {
        search = search.Trim();

        query = query.Where(x =>
            x.Listing.CropName.Contains(search) ||
            x.Farmer.FullName.Contains(search) ||
            (x.Farmer.Email != null &&
             x.Farmer.Email.Contains(search)));
    }

    // Filter active or inactive listings
    if (isActive.HasValue)
    {
        query = query.Where(x =>
            x.Listing.IsActive == isActive.Value);
    }

    return await query
        .OrderByDescending(x => x.Listing.CreatedAt)
        .Select(x => new AdminCropListingResponse
        {
            Id = x.Listing.Id,
            CropName = x.Listing.CropName,
            Description = x.Listing.Description,
            Quantity = x.Listing.Quantity,
            Unit = x.Listing.Unit,
            PricePerUnit = x.Listing.PricePerUnit,
            Location = x.Listing.Location,
            ImageUrl = x.Listing.ImageUrl,
            Status = x.Listing.Status,
            IsActive = x.Listing.IsActive,
            CreatedAt = x.Listing.CreatedAt,
            FarmerId = x.Listing.FarmerId,
            FarmerName = x.Farmer.FullName,
            FarmerEmail = x.Farmer.Email,
            CropCategoryId = x.Listing.CropCategoryId,
            CropCategoryName = x.Listing.CropCategory != null
                ? x.Listing.CropCategory.Name
                : null
        })
        .ToListAsync();
}
}
