
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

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
}
