
using AgroConnect.Application.DTOs.CropCategories;

namespace AgroConnect.Application.Interfaces;

public interface ICropCategoryService
{
    Task<CropCategoryResponse> CreateAsync(
        CreateCropCategoryRequest request);

    Task<IEnumerable<CropCategoryResponse>> GetAllAsync();

    Task<CropCategoryResponse?> GetByIdAsync(int id);

    Task<CropCategoryResponse?> UpdateAsync(
        int id,
        CreateCropCategoryRequest request);

    Task<bool> DeleteAsync(int id);
}
