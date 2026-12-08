
using AgroConnect.Application.DTOs.CropCategories;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class CropCategoriesController : ControllerBase
{
    private readonly ICropCategoryService _service;

    public CropCategoriesController(ICropCategoryService service)
    {
        _service = service;
    }

    // GET: api/CropCategories
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var categories = await _service.GetAllAsync();

        return Ok(categories);
    }

    // GET: api/CropCategories/1
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new
            {
                message = "Invalid category ID."
            });
        }

        var category = await _service.GetByIdAsync(id);

        if (category == null)
        {
            return NotFound(new
            {
                message = "Crop category not found."
            });
        }

        return Ok(category);
    }

    // POST: api/CropCategories
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(
        [FromBody] CreateCropCategoryRequest request)
    {
        var category = await _service.CreateAsync(request);

        return CreatedAtAction(
            nameof(GetById),
            new { id = category.Id },
            category);
    }

    // PUT: api/CropCategories/1
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] CreateCropCategoryRequest request)
    {
        if (id <= 0)
        {
            return BadRequest(new
            {
                message = "Invalid category ID."
            });
        }

        var category = await _service.UpdateAsync(id, request);

        if (category == null)
        {
            return NotFound(new
            {
                message = "Crop category not found."
            });
        }

        return Ok(category);
    }

    // DELETE: api/CropCategories/1
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new
            {
                message = "Invalid category ID."
            });
        }

        var deleted = await _service.DeleteAsync(id);

        if (!deleted)
        {
            return NotFound(new
            {
                message = "Crop category not found."
            });
        }

        return Ok(new
        {
            message = "Crop category deactivated successfully."
        });
    }
}
