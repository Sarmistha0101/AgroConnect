
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface ICategoryRepository
{
    Task<ProductCategory> AddAsync(ProductCategory category);

    Task<IEnumerable<ProductCategory>> GetAllAsync();

    Task<ProductCategory?> GetByIdAsync(int id);

Task<ProductCategory?> UpdateAsync(ProductCategory category);
Task<bool> DeleteAsync(int id);
}
