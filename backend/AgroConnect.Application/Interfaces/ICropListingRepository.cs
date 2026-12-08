
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface ICropListingRepository
{
    Task<CropListing> AddAsync(CropListing cropListing);

    Task<IEnumerable<CropListing>> GetAllAsync();

    Task<CropListing?> GetByIdAsync(int id);

    Task<CropListing?> UpdateAsync(CropListing cropListing);

    Task<bool> DeleteAsync(int id);


Task<(IEnumerable<CropListing> Items, int TotalCount)> SearchAsync(
    string? cropName,
    string? location,
    decimal? minPrice,
    decimal? maxPrice,
    int page,
    int pageSize);


}
