
namespace AgroConnect.Core.Entities;

public class Order
{
    public int Id { get; set; }

    // The crop being purchased
    public int CropListingId { get; set; }
    public CropListing? CropListing { get; set; }

    // The buyer who placed the order
    public string BuyerId { get; set; } = string.Empty;

    // Ordered quantity
    public decimal Quantity { get; set; }

    // Price when the order was placed
    public decimal PricePerUnit { get; set; }

    // Quantity multiplied by price
    public decimal TotalAmount { get; set; }

    // Pending, Confirmed, Shipped, Delivered, Cancelled
    public string Status { get; set; } = "Pending";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
