
using AgroConnect.Core.Entities;
using AgroConnect.Application.DTOs.AdminOrders;

namespace AgroConnect.Application.Interfaces;

public interface IOrderRepository
{
    Task<Order> AddAsync(Order order);

    Task<Order?> GetByIdAsync(int id);

    Task<IEnumerable<Order>> GetByBuyerIdAsync(string buyerId);

    Task<IEnumerable<Order>> GetByFarmerIdAsync(string farmerId);

    Task UpdateAsync(Order order);

    Task<IEnumerable<AdminOrderResponse>> GetAllForAdminAsync(
    string? search,
    string? status);
}
