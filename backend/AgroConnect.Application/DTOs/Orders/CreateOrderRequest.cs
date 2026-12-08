
using System.ComponentModel.DataAnnotations;

namespace AgroConnect.Application.DTOs.Orders;

public class CreateOrderRequest
{
    [Required]
    [Range(1, int.MaxValue)]
    public int CropListingId { get; set; }

    [Required]
    [Range(0.01, 1000000)]
    public decimal Quantity { get; set; }
}
