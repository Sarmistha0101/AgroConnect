
using System.Security.Claims;
using AgroConnect.Application.DTOs.Orders;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    // BUYER: Place a new order
    [HttpPost]
    [Authorize(Roles = "Buyer")]
    public async Task<IActionResult> CreateOrder(
        [FromBody] CreateOrderRequest request)
    {
        var buyerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(buyerId))
            return Unauthorized();

        try
        {
            var order = await _orderService.CreateOrderAsync(
                request, buyerId);

            return Ok(order);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // BUYER: View orders placed by the logged-in buyer
    [HttpGet("buyer")]
    [Authorize(Roles = "Buyer")]
    public async Task<IActionResult> GetBuyerOrders()
    {
        var buyerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(buyerId))
            return Unauthorized();

        var orders = await _orderService.GetBuyerOrdersAsync(buyerId);

        return Ok(orders);
    }

    // FARMER: View orders for the logged-in farmer's crops
    [HttpGet("farmer")]
    [Authorize(Roles = "Farmer")]
    public async Task<IActionResult> GetFarmerOrders()
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var orders = await _orderService.GetFarmerOrdersAsync(farmerId);

        return Ok(orders);
    }

    // FARMER: Update an order's status
    [HttpPut("{id}/status")]
    [Authorize(Roles = "Farmer")]
    public async Task<IActionResult> UpdateOrderStatus(
        int id,
        [FromBody] string status)
    {
        var farmerId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        try
        {
            var order = await _orderService.UpdateOrderStatusAsync(
                id, status, farmerId);

            if (order == null)
                return NotFound(new
                {
                    message = "Order not found or you do not own this crop."
                });

            return Ok(order);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // BUYER: Cancel their own pending order
    [HttpPost("{id}/cancel")]
    [Authorize(Roles = "Buyer")]
    public async Task<IActionResult> CancelOrder(int id)
    {
        var buyerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(buyerId))
            return Unauthorized();

        try
        {
            var order = await _orderService.CancelOrderAsync(
                id, buyerId);

            if (order == null)
            {
                return NotFound(new
                {
                    message = "Order not found or you do not own this order."
                });
            }

            return Ok(order);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    // BUYER: View details of their own order
    [HttpGet("buyer/{id}")]
    [Authorize(Roles = "Buyer")]
    public async Task<IActionResult> GetBuyerOrderById(int id)
    {
        var buyerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(buyerId))
            return Unauthorized();

        var order = await _orderService.GetBuyerOrderByIdAsync(
            id, buyerId);

        if (order == null)
        {
            return NotFound(new
            {
                message = "Order not found."
            });
        }

        return Ok(order);
    }


    // FARMER: View details of an order for their own crop
    [HttpGet("farmer/{id}")]
    [Authorize(Roles = "Farmer")]
    public async Task<IActionResult> GetFarmerOrderById(int id)
    {
        var farmerId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(farmerId))
            return Unauthorized();

        var order = await _orderService.GetFarmerOrderByIdAsync(
            id, farmerId);

        if (order == null)
        {
            return NotFound(new
            {
                message = "Order not found."
            });
        }

        return Ok(order);
    }

}
