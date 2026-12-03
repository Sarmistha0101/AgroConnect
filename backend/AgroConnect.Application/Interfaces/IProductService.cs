using AgroConnect.Application.DTOs.Products;

namespace AgroConnect.Application.Interfaces;

public interface IProductService
{
    Task<ProductResponse> CreateProductAsync(
        CreateProductRequest request);

    Task<IEnumerable<ProductResponse>> GetAllProductsAsync();

    Task<ProductResponse?> GetProductByIdAsync(int id);

    Task<ProductResponse?> UpdateProductAsync(
        int id,
        CreateProductRequest request);

    Task<bool> DeleteProductAsync(int id);
}