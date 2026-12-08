
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface ICropCategoryRepository
{
    Task<CropCategory> AddAsync(CropCategory category);

    Task<IEnumerable<CropCategory>> GetAllAsync();

    Task<CropCategory?> GetByIdAsync(int id);

    Task UpdateAsync(CropCategory category);

    Task DeleteAsync(CropCategory category);
}
