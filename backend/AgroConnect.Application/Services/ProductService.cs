using AgroConnect.Application.DTOs.Products;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
    }

    // Create Product
    public async Task<ProductResponse> CreateProductAsync(
        CreateProductRequest request)
    {
        var category = await _categoryRepository
            .GetByIdAsync(request.CategoryId);

        if (category == null)
        {
            throw new ArgumentException("Invalid category ID.");
        }

        var product = new Product
        {
            Name = request.Name,
            Description = request.Description,
            Price = request.Price,
            StockQuantity = request.StockQuantity,
            CategoryId = request.CategoryId
        };

        var createdProduct =
            await _productRepository.AddAsync(product);

        var result = await _productRepository
            .GetByIdAsync(createdProduct.Id);

        return MapToResponse(result!);
    }

    // Get All Products
    public async Task<IEnumerable<ProductResponse>> GetAllProductsAsync()
    {
        var products = await _productRepository.GetAllAsync();

        return products.Select(MapToResponse);
    }

    // Get Product By ID
    public async Task<ProductResponse?> GetProductByIdAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);

        return product == null ? null : MapToResponse(product);
    }

    // Update Product
    public async Task<ProductResponse?> UpdateProductAsync(
        int id,
        CreateProductRequest request)
    {
        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
        {
            return null;
        }

        var category = await _categoryRepository
            .GetByIdAsync(request.CategoryId);

        if (category == null)
        {
            throw new ArgumentException("Invalid category ID.");
        }

        product.Name = request.Name;
        product.Description = request.Description;
        product.Price = request.Price;
        product.StockQuantity = request.StockQuantity;
        product.CategoryId = request.CategoryId;

        var updatedProduct =
            await _productRepository.UpdateAsync(product);

        return updatedProduct == null
            ? null
            : MapToResponse(updatedProduct);
    }

    // Delete Product
    public async Task<bool> DeleteProductAsync(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);

        if (product == null)
        {
            return false;
        }

        return await _productRepository.DeleteAsync(id);
    }

    // Map Entity to Response DTO
    private static ProductResponse MapToResponse(Product product)
    {
        return new ProductResponse
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            IsActive = product.IsActive,
            CreatedAt = product.CreatedAt,
            CategoryId = product.CategoryId,
            CategoryName = product.Category.Name
        };
    }
}