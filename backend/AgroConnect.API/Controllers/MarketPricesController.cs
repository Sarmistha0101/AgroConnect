using AgroConnect.Application.DTOs.MarketPrices;
using AgroConnect.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AgroConnect.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MarketPricesController : ControllerBase
{
    private readonly IMarketPriceService _service;

    public MarketPricesController(IMarketPriceService service)
    {
        _service = service;
    }

    // Public: Get all active markets
    [HttpGet("markets")]
    [AllowAnonymous]
    public async Task<IActionResult> GetMarkets()
    {
        var markets = await _service.GetMarketsAsync();
        return Ok(markets);
    }

    // Admin: Add a market
    [HttpPost("markets")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateMarket(
        [FromBody] CreateMarketRequest request)
    {
        try
        {
            var market = await _service.CreateMarketAsync(request);
            return Ok(market);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Public: Get market prices with optional filters
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetPrices(
        [FromQuery] int? cropCategoryId,
        [FromQuery] int? marketId,
        [FromQuery] string? state,
        [FromQuery] string? district,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate)
    {
        try
        {
            var prices = await _service.GetPricesAsync(
                cropCategoryId,
                marketId,
                state,
                district,
                fromDate,
                toDate);

            return Ok(prices);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Admin: Add a market price record
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreatePrice(
        [FromBody] CreateMarketPriceRequest request)
    {
        try
        {
            var price = await _service.CreatePriceAsync(request);
            return Ok(price);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
