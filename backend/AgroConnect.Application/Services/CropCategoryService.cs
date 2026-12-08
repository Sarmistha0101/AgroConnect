
using AgroConnect.Application.DTOs.CropCategories;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class CropCategoryService : ICropCategoryService
{
    private readonly ICropCategoryRepository _repository;

    public CropCategoryService(ICropCategoryRepository repository)
    {
        _repository = repository;
    }

    // Create a new category
    public async Task<CropCategoryResponse> CreateAsync(
        CreateCropCategoryRequest request)
    {
        var category = new CropCategory
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var createdCategory = await _repository.AddAsync(category);

        return MapToResponse(createdCategory);
    }

    // Get all active categories
    public async Task<IEnumerable<CropCategoryResponse>> GetAllAsync()
    {
        var categories = await _repository.GetAllAsync();

        return categories.Select(MapToResponse);
    }

    // Get category by ID
    public async Task<CropCategoryResponse?> GetByIdAsync(int id)
    {
        var category = await _repository.GetByIdAsync(id);

        if (category == null || !category.IsActive)
        {
            return null;
        }

        return MapToResponse(category);
    }

    // Update category
    public async Task<CropCategoryResponse?> UpdateAsync(
        int id,
        CreateCropCategoryRequest request)
    {
        var category = await _repository.GetByIdAsync(id);

        if (category == null || !category.IsActive)
        {
            return null;
        }

        category.Name = request.Name.Trim();
        category.Description = request.Description?.Trim();

        await _repository.UpdateAsync(category);

        return MapToResponse(category);
    }

    // Soft delete category
    public async Task<bool> DeleteAsync(int id)
    {
        var category = await _repository.GetByIdAsync(id);

        if (category == null || !category.IsActive)
        {
            return false;
        }

        await _repository.DeleteAsync(category);

        return true;
    }

    // Convert Entity into Response DTO
    private static CropCategoryResponse MapToResponse(
        CropCategory category)
    {
        return new CropCategoryResponse
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IsActive = category.IsActive,
            CreatedAt = category.CreatedAt
        };
    }
}
