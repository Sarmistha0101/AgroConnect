
using AgroConnect.Application.DTOs.Categories;

namespace AgroConnect.Application.Interfaces;

public interface ICategoryService
{
    Task<CategoryResponse> CreateCategoryAsync(
        CreateCategoryRequest request);

    Task<IEnumerable<CategoryResponse>> GetAllCategoriesAsync();

    Task<CategoryResponse?> GetCategoryByIdAsync(int id);

    Task<CategoryResponse?> UpdateCategoryAsync(
    int id,
    CreateCategoryRequest request);

    Task<bool> DeleteCategoryAsync(int id);
}
