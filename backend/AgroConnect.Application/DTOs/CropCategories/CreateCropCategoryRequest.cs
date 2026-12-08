
using System.ComponentModel.DataAnnotations;

namespace AgroConnect.Application.DTOs.CropCategories;

public class CreateCropCategoryRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }
}
