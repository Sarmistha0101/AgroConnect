
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Interfaces;

public interface IOrderRepository
{
    Task<Order> AddAsync(Order order);

    Task<Order?> GetByIdAsync(int id);

    Task<IEnumerable<Order>> GetByBuyerIdAsync(string buyerId);

    Task<IEnumerable<Order>> GetByFarmerIdAsync(string farmerId);

    Task UpdateAsync(Order order);
}
