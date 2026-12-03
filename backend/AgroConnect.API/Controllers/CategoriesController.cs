
using AgroConnect.Application.DTOs.Categories;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoriesController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    // POST: api/categories
    [HttpPost]
    public async Task<ActionResult<CategoryResponse>> CreateCategory(
        [FromBody] CreateCategoryRequest request)
    {
        var category = await _categoryService.CreateCategoryAsync(request);

        return CreatedAtAction(
            nameof(GetCategoryById),
            new { id = category.Id },
            category);
    }

    // GET: api/categories
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CategoryResponse>>> GetAllCategories()
    {
        var categories = await _categoryService.GetAllCategoriesAsync();

        return Ok(categories);
    }

    // GET: api/categories/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<CategoryResponse>> GetCategoryById(int id)
    {
        var category = await _categoryService.GetCategoryByIdAsync(id);

        if (category == null)
        {
            return NotFound(new
            {
                message = $"Category with ID {id} was not found."
            });
        }

        return Ok(category);
    }

    // PUT: api/categories/5
[HttpPut("{id:int}")]
public async Task<ActionResult<CategoryResponse>> UpdateCategory(
    int id,
    [FromBody] CreateCategoryRequest request)
{
    var category = await _categoryService.UpdateCategoryAsync(id, request);

    if (category == null)
    {
        return NotFound(new
        {
            message = $"Category with ID {id} was not found."
        });
    }

    return Ok(category);
}

// DELETE: api/categories/5
[HttpDelete("{id:int}")]
public async Task<IActionResult> DeleteCategory(int id)
{
    var isDeleted = await _categoryService.DeleteCategoryAsync(id);

    if (!isDeleted)
    {
        return NotFound(new
        {
            message = $"Category with ID {id} was not found."
        });
    }

    return NoContent();
}
}
