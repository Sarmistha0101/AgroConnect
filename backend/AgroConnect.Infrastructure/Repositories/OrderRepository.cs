
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using AgroConnect.Application.DTOs.AdminOrders;

namespace AgroConnect.Infrastructure.Repositories;

public class OrderRepository : IOrderRepository
{
    private readonly ApplicationDbContext _context;

    public OrderRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Create a new order
    public async Task<Order> AddAsync(Order order)
    {
        await _context.Orders.AddAsync(order);

        await _context.SaveChangesAsync();

        return order;
    }

    // Get order by ID
    public async Task<Order?> GetByIdAsync(int id)
    {
        return await _context.Orders
            .Include(o => o.CropListing)
            .FirstOrDefaultAsync(o => o.Id == id);
    }

    // Get all orders placed by a buyer
    public async Task<IEnumerable<Order>> GetByBuyerIdAsync(string buyerId)
    {
        return await _context.Orders
            .Include(o => o.CropListing)
            .Where(o => o.BuyerId == buyerId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    // Get all orders for a farmer's crop listings
    public async Task<IEnumerable<Order>> GetByFarmerIdAsync(string farmerId)
    {
        return await _context.Orders
            .Include(o => o.CropListing)
            .Where(o => o.CropListing != null &&
                        o.CropListing.FarmerId == farmerId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    // Update an existing order
    public async Task UpdateAsync(Order order)
    {
        _context.Orders.Update(order);

        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<AdminOrderResponse>> GetAllForAdminAsync(
    string? search,
    string? status)
{
    var query =
        from order in _context.Orders.AsNoTracking()
        join listing in _context.CropListings.AsNoTracking()
            on order.CropListingId equals listing.Id
        join buyer in _context.Users.AsNoTracking()
            on order.BuyerId equals buyer.Id
        join farmer in _context.Users.AsNoTracking()
            on listing.FarmerId equals farmer.Id
        select new
        {
            Order = order,
            Listing = listing,
            Buyer = buyer,
            Farmer = farmer
        };

    // Search by crop, buyer name/email, or farmer name/email.
    if (!string.IsNullOrWhiteSpace(search))
    {
        search = search.Trim();

        query = query.Where(x =>
            x.Listing.CropName.Contains(search) ||
            x.Buyer.FullName.Contains(search) ||
            (x.Buyer.Email != null &&
             x.Buyer.Email.Contains(search)) ||
            x.Farmer.FullName.Contains(search) ||
            (x.Farmer.Email != null &&
             x.Farmer.Email.Contains(search)));
    }

    // Filter by order status.
    if (!string.IsNullOrWhiteSpace(status))
    {
        status = status.Trim();

        query = query.Where(x =>
            x.Order.Status == status);
    }

    return await query
        .OrderByDescending(x => x.Order.CreatedAt)
        .Select(x => new AdminOrderResponse
        {
            Id = x.Order.Id,
            CropListingId = x.Order.CropListingId,
            CropName = x.Listing.CropName,

            BuyerId = x.Order.BuyerId,
            BuyerName = x.Buyer.FullName,
            BuyerEmail = x.Buyer.Email,

            FarmerId = x.Listing.FarmerId,
            FarmerName = x.Farmer.FullName,
            FarmerEmail = x.Farmer.Email,

            Quantity = x.Order.Quantity,
            Unit = x.Listing.Unit,
            PricePerUnit = x.Order.PricePerUnit,
            TotalAmount = x.Order.TotalAmount,
            Status = x.Order.Status,
            CreatedAt = x.Order.CreatedAt
        })
        .ToListAsync();
}

}
