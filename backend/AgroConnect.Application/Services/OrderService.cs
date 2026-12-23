
using AgroConnect.Application.DTOs.Orders;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;
using AgroConnect.Application.DTOs.AdminOrders;

namespace AgroConnect.Application.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly ICropListingRepository _cropListingRepository;

    public OrderService(IOrderRepository orderRepository, ICropListingRepository cropListingRepository)
    {
        _orderRepository = orderRepository;
        _cropListingRepository = cropListingRepository;
    }

    // Buyer creates a new order
    public async Task<OrderResponse> CreateOrderAsync(CreateOrderRequest request, string buyerId)
    {
        // Find the crop listing
        var cropListing = await _cropListingRepository
            .GetByIdAsync(request.CropListingId);

        if (cropListing == null || !cropListing.IsActive || cropListing.Status != "Available")
        {
            throw new InvalidOperationException("Crop listing is not available.");
        }

        // Validate requested quantity
        if (request.Quantity <= 0)
        {
            throw new InvalidOperationException("Order quantity must be greater than zero.");
        }

        if (request.Quantity > cropListing.Quantity)
        {
            throw new InvalidOperationException("Requested quantity exceeds available stock.");
        }

        // Calculate total amount
        decimal totalAmount = request.Quantity * cropListing.PricePerUnit;

        // Create order
        var order = new Order
        {
            CropListingId = cropListing.Id,
            BuyerId = buyerId,
            Quantity = request.Quantity,
            PricePerUnit = cropListing.PricePerUnit,
            TotalAmount = totalAmount,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        // Reduce available crop quantity
        cropListing.Quantity -= request.Quantity;

        // Save updated crop quantity
        await _cropListingRepository.UpdateAsync(cropListing);

        // Save order
        var createdOrder = await _orderRepository.AddAsync(order);

        return MapToResponse(createdOrder, cropListing);
    }

    // Buyer views their orders
    public async Task<IEnumerable<OrderResponse>> GetBuyerOrdersAsync(string buyerId)
    {
        var orders = await _orderRepository.GetByBuyerIdAsync(buyerId);

        return orders.Select(order => MapToResponse(order, order.CropListing!));
    }

    // Farmer views orders for their crop listings
    public async Task<IEnumerable<OrderResponse>> GetFarmerOrdersAsync(string farmerId)
    {
        var orders = await _orderRepository.GetByFarmerIdAsync(farmerId);

        return orders.Select(order => MapToResponse(order, order.CropListing!));
    }

    // Farmer updates order status
    public async Task<OrderResponse?> UpdateOrderStatusAsync(int orderId, string status, string farmerId)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null || order.CropListing == null)
        {
            return null;
        }

        // Check whether this farmer owns the crop
        if (order.CropListing.FarmerId != farmerId)
        {
            return null;
        }

        // Allow only valid status values
        var allowedStatuses = new[]
        {
            "Confirmed",
            "Shipped",
            "Delivered"
        };

        var validStatus = allowedStatuses.FirstOrDefault(s => s.Equals(status, StringComparison.OrdinalIgnoreCase));

        if (validStatus == null)
        {
            throw new InvalidOperationException("Invalid order status.");
        }

        // Prevent moving backwards in the order process
        var statusOrder = new Dictionary<string, int>
        {
            { "Pending", 0 },
            { "Confirmed", 1 },
            { "Shipped", 2 },
            { "Delivered", 3 }
        };

        if (!statusOrder.ContainsKey(order.Status) || statusOrder[validStatus] <= statusOrder[order.Status])
        {
            throw new InvalidOperationException("Invalid order status transition.");
        }

        order.Status = validStatus;

        await _orderRepository.UpdateAsync(order);

        return MapToResponse(order, order.CropListing);
    }

    // Convert entity into response DTO
    private static OrderResponse MapToResponse(Order order, CropListing cropListing)
    {
        return new OrderResponse
        {
            Id = order.Id,
            CropListingId = order.CropListingId,
            CropName = cropListing.CropName,
            BuyerId = order.BuyerId,
            FarmerId = cropListing.FarmerId,
            Quantity = order.Quantity,
            Unit = cropListing.Unit,
            PricePerUnit = order.PricePerUnit,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            CreatedAt = order.CreatedAt
        };
    }

public async Task<OrderResponse?> CancelOrderAsync(
    int orderId,
    string buyerId)
{
    return await CancelPendingOrderAsync(orderId, buyerId);
}

private async Task<OrderResponse?> CancelPendingOrderAsync(
    int orderId,
    string? buyerId = null)
{
    var order = await _orderRepository.GetByIdAsync(orderId);

    if (order == null || order.CropListing == null)
        return null;

    if (buyerId != null && order.BuyerId != buyerId)
        return null;

    if (order.Status != "Pending")
    {
        throw new InvalidOperationException(
            "Only pending orders can be cancelled.");
    }

    var cropListing = order.CropListing;

    cropListing.Quantity += order.Quantity;
    order.Status = "Cancelled";

    await _cropListingRepository.UpdateAsync(cropListing);
    await _orderRepository.UpdateAsync(order);

    return MapToResponse(order, cropListing);
}
   /* public async Task<OrderResponse?> CancelOrderAsync(int orderId, string buyerId)
    {
        // Find the order
        var order = await _orderRepository.GetByIdAsync(orderId);

        // Check whether the order exists
        if (order == null || order.CropListing == null)
        {
            return null;
        }

        // Ensure the logged-in buyer owns this order
        if (order.BuyerId != buyerId)
        {
            return null;
        }

        // Only Pending orders can be cancelled
        if (order.Status != "Pending")
        {
            throw new InvalidOperationException("Only pending orders can be cancelled.");
        }

        // Restore the crop quantity
        var cropListing = order.CropListing;

        cropListing.Quantity += order.Quantity;

        // Mark the order as cancelled
        order.Status = "Cancelled";

        // Save the changes
        await _cropListingRepository.UpdateAsync(cropListing);
        await _orderRepository.UpdateAsync(order);

        return MapToResponse(order, cropListing);
    }*/

    public async Task<OrderResponse?> GetBuyerOrderByIdAsync(int orderId, string buyerId)
    {
        // Find the order using its ID
        var order = await _orderRepository.GetByIdAsync(orderId);

        // Check whether the order exists
        if (order == null || order.CropListing == null)
        {
            return null;
        }

        // Verify that the logged-in buyer owns this order
        if (order.BuyerId != buyerId)
        {
            return null;
        }

        // Return the order details
        return MapToResponse(order, order.CropListing);
    }

    public async Task<OrderResponse?> GetFarmerOrderByIdAsync(int orderId, string farmerId)
    {
        // Find the order
        var order = await _orderRepository.GetByIdAsync(orderId);

        // Check whether the order exists
        if (order == null || order.CropListing == null)
        {
            return null;
        }

        // Verify that the logged-in farmer owns the crop listing
        if (order.CropListing.FarmerId != farmerId)
        {
            return null;
        }

        // Return the order details
        return MapToResponse(order, order.CropListing);
    }
    // Admin views all orders with buyer and farmer details
    public async Task<IEnumerable<AdminOrderResponse>> GetAdminOrdersAsync(string? search, string? status)
    {
        return await _orderRepository.GetAllForAdminAsync(search, status);
    }

    // Admin updates an order's status
    public async Task<OrderResponse?> UpdateAdminOrderStatusAsync(int orderId, string status)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null || order.CropListing == null)
        {
            return null;
        }

        var cropListing = order.CropListing;

        // Normalize and validate the requested status
        var validStatuses = new[]
        {
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled"
    };

        var validStatus = validStatuses.FirstOrDefault(s => s.Equals(status?.Trim(), StringComparison.OrdinalIgnoreCase));

        if (validStatus == null)
        {
            throw new InvalidOperationException("Invalid order status.");
        }

        // Cancellation is only allowed for pending orders
        if (validStatus == "Cancelled")
        {
            if (order.Status != "Pending")
            {
                throw new InvalidOperationException("Only pending orders can be cancelled.");
            }

            // Restore the quantity to the crop listing
            cropListing.Quantity += order.Quantity;

            order.Status = "Cancelled";

            await _cropListingRepository.UpdateAsync(cropListing);
            await _orderRepository.UpdateAsync(order);

            return MapToResponse(order, cropListing);
        }

        // Enforce forward-only order transitions
        var allowedTransitions = new Dictionary<string, string>
    {
        { "Pending", "Confirmed" },
        { "Confirmed", "Shipped" },
        { "Shipped", "Delivered" }
    };

        if (!allowedTransitions.TryGetValue(order.Status, out var nextStatus) || nextStatus != validStatus)
        {
            throw new InvalidOperationException("Invalid order status transition.");
        }

        order.Status = validStatus;

        await _orderRepository.UpdateAsync(order);

        return MapToResponse(order, cropListing);
    }

}
