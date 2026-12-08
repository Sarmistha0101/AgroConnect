
using AgroConnect.Application.DTOs.Orders;

namespace AgroConnect.Application.Interfaces;

public interface IOrderService
{
    Task<OrderResponse> CreateOrderAsync(
        CreateOrderRequest request,
        string buyerId);

    Task<IEnumerable<OrderResponse>> GetBuyerOrdersAsync(
        string buyerId);

    Task<IEnumerable<OrderResponse>> GetFarmerOrdersAsync(
        string farmerId);

    Task<OrderResponse?> UpdateOrderStatusAsync(
        int orderId,
        string status,
        string farmerId);

    Task<OrderResponse?> CancelOrderAsync(
        int orderId,
        string buyerId);

        Task<OrderResponse?> GetBuyerOrderByIdAsync(
    int orderId,
    string buyerId);


Task<OrderResponse?> GetFarmerOrderByIdAsync(
    int orderId,
    string farmerId);

}
