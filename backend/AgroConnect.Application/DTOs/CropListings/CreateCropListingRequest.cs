
using System.ComponentModel.DataAnnotations;

namespace AgroConnect.Application.DTOs.CropListings;

public class CreateCropListingRequest
{
    [Required(ErrorMessage = "Crop name is required.")]
    [StringLength(150, MinimumLength = 2)]
    public string CropName { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Range(0.01, 100000000,
        ErrorMessage = "Quantity must be greater than zero.")]
    public decimal Quantity { get; set; }

    [Required]
    [StringLength(20)]
    public string Unit { get; set; } = "Kg";

    [Range(0.01, 10000000,
        ErrorMessage = "Price per unit must be greater than zero.")]
    public decimal PricePerUnit { get; set; }

    [StringLength(200)]
    public string? Location { get; set; }

    // Selected crop category
    public int? CropCategoryId { get; set; }
}
