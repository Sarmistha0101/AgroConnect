
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class AdminOrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public AdminOrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    // GET: api/AdminOrders
    // GET: api/AdminOrders?search=rice
    // GET: api/AdminOrders?status=Pending
    // GET: api/AdminOrders?search=rice&status=Pending
    [HttpGet]
    public async Task<IActionResult> GetAllOrders(
        [FromQuery] string? search,
        [FromQuery] string? status)
    {
        var allowedStatuses = new[]
        {
            "Pending",
            "Confirmed",
            "Shipped",
            "Delivered",
            "Cancelled"
        };

        if (!string.IsNullOrWhiteSpace(status))
        {
            var validStatus = allowedStatuses.FirstOrDefault(
                s => s.Equals(
                    status.Trim(),
                    StringComparison.OrdinalIgnoreCase));

            if (validStatus == null)
            {
                return BadRequest(new
                {
                    message = "Invalid order status."
                });
            }

            status = validStatus;
        }

        var orders = await _orderService.GetAdminOrdersAsync(
            search,
            status);

        return Ok(orders);
    }
    // PUT: api/AdminOrders/1/status
[HttpPut("{id:int}/status")]
public async Task<IActionResult> UpdateOrderStatus(
    int id,
    [FromBody] string status)
{
    try
    {
        var order = await _orderService.UpdateAdminOrderStatusAsync(
            id,
            status);

        if (order == null)
        {
            return NotFound(new
            {
                message = "Order not found."
            });
        }

        return Ok(new
        {
            message = "Order status updated successfully.",
            order
        });
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new
        {
            message = ex.Message
        });
    }
}
}
