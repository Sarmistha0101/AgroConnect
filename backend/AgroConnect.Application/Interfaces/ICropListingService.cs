
using AgroConnect.Application.DTOs.Common;
using AgroConnect.Application.DTOs.CropListings;
using AgroConnect.Application.DTOs.AdminCropListings;
namespace AgroConnect.Application.Interfaces;

public interface ICropListingService
{
    // Create Crop Listing
    Task<CropListingResponse> CreateCropListingAsync(
        CreateCropListingRequest request,
        string farmerId);

    // Get All Crop Listings
    Task<IEnumerable<CropListingResponse>> GetAllCropListingsAsync();

    // Get Crop Listings belonging to a specific Farmer
    Task<IEnumerable<CropListingResponse>> GetMyCropListingsAsync(
        string farmerId);

    // Get Crop Listing By ID
    Task<CropListingResponse?> GetCropListingByIdAsync(int id);

    // Update Crop Listing
    Task<CropListingResponse?> UpdateCropListingAsync(
        int id,
        CreateCropListingRequest request,
        string farmerId);

    // Delete Crop Listing
    Task<bool> DeleteCropListingAsync(int id, string farmerId);

    // Update Crop Listing Availability
    Task<CropListingResponse?> UpdateCropListingAvailabilityAsync(
        int id,
        bool isActive,
        string farmerId);

    // Search Crop Listings with Pagination
    Task<PagedResponse<CropListingResponse>> SearchAsync(
        string? cropName,
        string? location,
        decimal? minPrice,
        decimal? maxPrice,
        int page,
        int pageSize);

    // Update Crop Listing Image
    Task<CropListingResponse?> UpdateCropListingImageAsync(
        int id,
        string imageUrl,
        string farmerId);

        // Admin: Get all crop listings with search and status filter
Task<IEnumerable<AdminCropListingResponse>> GetAdminCropListingsAsync(
    string? search,
    bool? isActive);

// Admin: Update crop listing availability
Task<CropListingResponse?> UpdateAdminCropListingAvailabilityAsync(
    int id,
    bool isActive);

// Admin: Delete any crop listing
Task<bool> DeleteAdminCropListingAsync(int id);
}
