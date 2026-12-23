
using AgroConnect.Core.Entities;
using AgroConnect.Application.DTOs.AdminCropListings;
namespace AgroConnect.Application.Interfaces;

public interface ICropListingRepository
{
    Task<CropListing> AddAsync(CropListing cropListing);

    Task<IEnumerable<CropListing>> GetAllAsync();

    Task<CropListing?> GetByIdAsync(int id);

    // Get listings created by a specific farmer
    Task<IEnumerable<CropListing>> GetByFarmerIdAsync(
        string farmerId);

    Task<CropListing?> UpdateAsync(CropListing cropListing);

    Task<bool> DeleteAsync(int id);

    Task<(IEnumerable<CropListing> Items, int TotalCount)> SearchAsync(
        string? cropName,
        string? location,
        decimal? minPrice,
        decimal? maxPrice,
        int page,
        int pageSize);

        Task<IEnumerable<AdminCropListingResponse>> GetAllForAdminAsync(
    string? search,
    bool? isActive);
}
