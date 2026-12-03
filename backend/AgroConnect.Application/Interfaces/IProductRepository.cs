using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface IProductRepository
{
    Task<Product> AddAsync(Product product);

    Task<IEnumerable<Product>> GetAllAsync();

    Task<Product?> GetByIdAsync(int id);

    Task<Product?> UpdateAsync(Product product);

    Task<bool> DeleteAsync(int id);
}