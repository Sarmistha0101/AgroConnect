namespace AgroConnect.Application.Interfaces;
using AgroConnect.Application.DTOs.Common;
using AgroConnect.Application.DTOs.CropListings;

public interface ICropListingService
{
    Task<CropListingResponse> CreateCropListingAsync(
        CreateCropListingRequest request,
        string farmerId);

    Task<IEnumerable<CropListingResponse>> GetAllCropListingsAsync();

    Task<CropListingResponse?> GetCropListingByIdAsync(int id);

    Task<CropListingResponse?> UpdateCropListingAsync(
        int id,
        CreateCropListingRequest request,
        string farmerId);

    Task<bool> DeleteCropListingAsync(int id, string farmerId);

   Task<PagedResponse<CropListingResponse>> SearchAsync(
    string? cropName,
    string? location,
    decimal? minPrice,
    decimal? maxPrice,
    int page,
    int pageSize);
    
}
