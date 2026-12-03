
using AgroConnect.Application.DTOs.Categories;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    // Create Category
    public async Task<CategoryResponse> CreateCategoryAsync(
        CreateCategoryRequest request)
    {
        var category = new ProductCategory
        {
            Name = request.Name,
            Description = request.Description
        };

        var createdCategory =
            await _categoryRepository.AddAsync(category);

        return MapToResponse(createdCategory);
    }

    // Get All Categories
    public async Task<IEnumerable<CategoryResponse>> GetAllCategoriesAsync()
    {
        var categories = await _categoryRepository.GetAllAsync();

        return categories.Select(MapToResponse);
    }

    // Get Category By ID
    public async Task<CategoryResponse?> GetCategoryByIdAsync(int id)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        return category == null ? null : MapToResponse(category);
    }

    // Map Entity to Response DTO
    private static CategoryResponse MapToResponse(
        ProductCategory category)
    {
        return new CategoryResponse
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IsActive = category.IsActive,
            CreatedAt = category.CreatedAt
        };
    }

    public async Task<CategoryResponse?> UpdateCategoryAsync(
    int id,
    CreateCategoryRequest request)
    {
        var category = await _categoryRepository.GetByIdAsync(id);

        if (category == null)
        {
            return null;
        }

        category.Name = request.Name;
        category.Description = request.Description;

        var updatedCategory =
            await _categoryRepository.UpdateAsync(category);

        return updatedCategory == null
            ? null
            : MapToResponse(updatedCategory);
    }
    public async Task<bool> DeleteCategoryAsync(int id)
{
    var category = await _categoryRepository.GetByIdAsync(id);

    if (category == null)
    {
        return false;
    }

    return await _categoryRepository.DeleteAsync(id);
}
}
