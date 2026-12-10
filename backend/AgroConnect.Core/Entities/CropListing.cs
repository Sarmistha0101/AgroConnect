
namespace AgroConnect.Core.Entities;

public class CropListing
{
    public int Id { get; set; }

    public string CropName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Quantity { get; set; }

    public string Unit { get; set; } = "Kg";

    public decimal PricePerUnit { get; set; }

    public string? Location { get; set; }

    // Uploaded crop image URL
public string? ImageUrl { get; set; }

    public string Status { get; set; } = "Available";

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign Key
    public string FarmerId { get; set; } = string.Empty;
    public int? CropCategoryId { get; set; }

public CropCategory? CropCategory { get; set; }
}
