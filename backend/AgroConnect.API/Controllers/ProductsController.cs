
using AgroConnect.Application.DTOs.Products;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    // POST: api/Products
    [HttpPost]
    public async Task<IActionResult> CreateProduct(
        CreateProductRequest request)
    {
        try
        {
            var result = await _productService.CreateProductAsync(request);
            return CreatedAtAction(
                nameof(GetProductById),
                new { id = result.Id },
                result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET: api/Products
    [HttpGet]
    public async Task<IActionResult> GetAllProducts()
    {
        var products = await _productService.GetAllProductsAsync();
        return Ok(products);
    }

    // GET: api/Products/5
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProductById(int id)
    {
        var product = await _productService.GetProductByIdAsync(id);

        if (product == null)
            return NotFound(new { message = "Product not found." });

        return Ok(product);
    }

    // PUT: api/Products/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateProduct(
        int id,
        CreateProductRequest request)
    {
        try
        {
            var product = await _productService.UpdateProductAsync(id, request);

            if (product == null)
                return NotFound(new { message = "Product not found." });

            return Ok(product);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // DELETE: api/Products/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var deleted = await _productService.DeleteProductAsync(id);

        if (!deleted)
            return NotFound(new { message = "Product not found." });

        return NoContent();
    }
}
