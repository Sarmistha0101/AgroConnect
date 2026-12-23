
using AgroConnect.Application.DTOs.CropListings;
using AgroConnect.Application.DTOs.Common;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Application.DTOs.AdminCropListings;

namespace AgroConnect.Application.Services;

public class CropListingService : ICropListingService
{
    private readonly ICropListingRepository _cropListingRepository;
    private readonly ICropCategoryRepository _cropCategoryRepository;

    public CropListingService(
        ICropListingRepository cropListingRepository,
        ICropCategoryRepository cropCategoryRepository)
    {
        _cropListingRepository = cropListingRepository;
        _cropCategoryRepository = cropCategoryRepository;
    }

    // Validate selected category
    private async Task ValidateCategoryAsync(int? categoryId)
    {
        if (!categoryId.HasValue)
        {
            return;
        }

        var category = await _cropCategoryRepository.GetByIdAsync(
            categoryId.Value);

        if (category == null || !category.IsActive)
        {
            throw new ArgumentException(
                "Selected crop category does not exist or is inactive.");
        }
    }

    // Create Crop Listing
    public async Task<CropListingResponse> CreateCropListingAsync(
        CreateCropListingRequest request,
        string farmerId)
    {
        await ValidateCategoryAsync(request.CropCategoryId);

        var cropListing = new CropListing
        {
            CropName = request.CropName,
            Description = request.Description,
            Quantity = request.Quantity,
            Unit = request.Unit,
            PricePerUnit = request.PricePerUnit,
            Location = request.Location,
            FarmerId = farmerId,
            CropCategoryId = request.CropCategoryId
        };

        var createdListing =
            await _cropListingRepository.AddAsync(cropListing);

        // Load the selected category for the response
        if (createdListing.CropCategoryId.HasValue)
        {
            createdListing.CropCategory =
                await _cropCategoryRepository.GetByIdAsync(
                    createdListing.CropCategoryId.Value);
        }

        return MapToResponse(createdListing);
    }

    // Get All Crop Listings
    public async Task<IEnumerable<CropListingResponse>>
        GetAllCropListingsAsync()
    {
        var listings = await _cropListingRepository.GetAllAsync();

        return listings
            .Where(c => c.IsActive)
            .Select(MapToResponse);
    }
// Get Crop Listings belonging to a specific Farmer
public async Task<IEnumerable<CropListingResponse>>
    GetMyCropListingsAsync(string farmerId)
{
    var listings =
        await _cropListingRepository.GetByFarmerIdAsync(farmerId);

    return listings.Select(MapToResponse);
}
    // Get Crop Listing By ID
    public async Task<CropListingResponse?> GetCropListingByIdAsync(
        int id)
    {
        var listing = await _cropListingRepository.GetByIdAsync(id);

        if (listing == null || !listing.IsActive)
        {
            return null;
        }

        return MapToResponse(listing);
    }

    // Update Crop Listing
    public async Task<CropListingResponse?> UpdateCropListingAsync(
        int id,
        CreateCropListingRequest request,
        string farmerId)
    {
        var listing = await _cropListingRepository.GetByIdAsync(id);

        if (listing == null || listing.FarmerId != farmerId)
        {
            return null;
        }

        await ValidateCategoryAsync(request.CropCategoryId);

        listing.CropName = request.CropName;
        listing.Description = request.Description;
        listing.Quantity = request.Quantity;
        listing.Unit = request.Unit;
        listing.PricePerUnit = request.PricePerUnit;
        listing.Location = request.Location;
        listing.CropCategoryId = request.CropCategoryId;

        var updatedListing =
            await _cropListingRepository.UpdateAsync(listing);

        return updatedListing == null
            ? null
            : MapToResponse(updatedListing);
    }

// Update Crop Listing Availability (Active / Inactive)
public async Task<CropListingResponse?> UpdateCropListingAvailabilityAsync(
    int id,
    bool isActive,
    string farmerId)
{
    var listing = await _cropListingRepository.GetByIdAsync(id);

    // Check whether the listing exists and belongs to this farmer
    if (listing == null || listing.FarmerId != farmerId)
    {
        return null;
    }

    // Update availability
    listing.IsActive = isActive;

    var updatedListing = await _cropListingRepository.UpdateAsync(listing);

    return updatedListing == null ? null : MapToResponse(updatedListing);
}

    // Delete Crop Listing
    public async Task<bool> DeleteCropListingAsync(
        int id,
        string farmerId)
    {
        var listing = await _cropListingRepository.GetByIdAsync(id);

        if (listing == null || listing.FarmerId != farmerId)
        {
            return false;
        }

        return await _cropListingRepository.DeleteAsync(id);
    }
    // Update Crop Listing Image
    public async Task<CropListingResponse?> UpdateCropListingImageAsync(
        int id,
        string imageUrl,
        string farmerId)
    {
        var listing = await _cropListingRepository.GetByIdAsync(id);

        // Check whether the listing exists and belongs to this farmer
        if (listing == null || listing.FarmerId != farmerId)
        {
            return null;
        }

        // Save the image URL
        listing.ImageUrl = imageUrl;

        var updatedListing =
            await _cropListingRepository.UpdateAsync(listing);

        return updatedListing == null
            ? null
            : MapToResponse(updatedListing);
    }
    // Map Entity to Response DTO
    private static CropListingResponse MapToResponse(
        CropListing listing)
    {
        return new CropListingResponse
        {
            Id = listing.Id,
            CropName = listing.CropName,
            Description = listing.Description,
            Quantity = listing.Quantity,
            Unit = listing.Unit,
            PricePerUnit = listing.PricePerUnit,
            Location = listing.Location,
            ImageUrl = listing.ImageUrl,
            Status = listing.Status,
            IsActive = listing.IsActive,
            CreatedAt = listing.CreatedAt,
            FarmerId = listing.FarmerId,
            CropCategoryId = listing.CropCategoryId,
            CropCategoryName = listing.CropCategory?.Name
        };
    }

    // Search Crop Listings with Pagination
    public async Task<PagedResponse<CropListingResponse>> SearchAsync(
        string? cropName,
        string? location,
        decimal? minPrice,
        decimal? maxPrice,
        int page,
        int pageSize)
    {
        var result = await _cropListingRepository.SearchAsync(            cropName,            location,            minPrice,            maxPrice,            page,            pageSize);
        return new PagedResponse<CropListingResponse>
        {
            Items = result.Items.Select(MapToResponse),
            Page = page,
            PageSize = pageSize,
            TotalCount = result.TotalCount
        };
    }

    // ==========================================
// ADMIN: GET ALL CROP LISTINGS
// ==========================================
public async Task<IEnumerable<AdminCropListingResponse>>
    GetAdminCropListingsAsync(
        string? search,
        bool? isActive)
{
    return await _cropListingRepository.GetAllForAdminAsync(
        search,
        isActive);
}


// ==========================================
// ADMIN: UPDATE CROP LISTING AVAILABILITY
// ==========================================
public async Task<CropListingResponse?>
    UpdateAdminCropListingAvailabilityAsync(
        int id,
        bool isActive)
{
    var listing = await _cropListingRepository.GetByIdAsync(id);

    if (listing == null)
    {
        return null;
    }

    listing.IsActive = isActive;

    var updatedListing =
        await _cropListingRepository.UpdateAsync(listing);

    return updatedListing == null
        ? null
        : MapToResponse(updatedListing);
}


// ==========================================
// ADMIN: DELETE CROP LISTING
// ==========================================
public async Task<bool> DeleteAdminCropListingAsync(int id)
{
    var listing = await _cropListingRepository.GetByIdAsync(id);

    if (listing == null)
    {
        return false;
    }

    return await _cropListingRepository.DeleteAsync(id);
}
}
