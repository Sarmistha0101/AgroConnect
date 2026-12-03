using System.ComponentModel.DataAnnotations;

namespace AgroConnect.Application.DTOs.Products;

public class CreateProductRequest
{
    [Required(ErrorMessage = "Product name is required.")]
    [StringLength(150, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [Range(0.01, 10000000,
        ErrorMessage = "Price must be greater than zero.")]
    public decimal Price { get; set; }

    [Range(0, 1000000,
        ErrorMessage = "Stock quantity cannot be negative.")]
    public int StockQuantity { get; set; }

    [Range(1, int.MaxValue,
        ErrorMessage = "Please select a valid category.")]
    public int CategoryId { get; set; }
}