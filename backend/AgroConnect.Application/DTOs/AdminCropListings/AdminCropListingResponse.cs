
namespace AgroConnect.Application.DTOs.AdminCropListings;

public class AdminCropListingResponse
{
    public int Id { get; set; }

    public string CropName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Quantity { get; set; }

    public string Unit { get; set; } = "Kg";

    public decimal PricePerUnit { get; set; }

    public string? Location { get; set; }

    public string? ImageUrl { get; set; }

    public string Status { get; set; } = string.Empty;

    public bool IsActive { get; set; }

    public DateTime CreatedAt { get; set; }

    public string FarmerId { get; set; } = string.Empty;

    public string FarmerName { get; set; } = string.Empty;

    public string? FarmerEmail { get; set; }

    public int? CropCategoryId { get; set; }

    public string? CropCategoryName { get; set; }
}
