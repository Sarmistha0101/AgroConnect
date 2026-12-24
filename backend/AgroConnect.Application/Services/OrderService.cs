
using AgroConnect.Application.DTOs.Orders;
using AgroConnect.Application.DTOs.AdminOrders;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly ICropListingRepository _cropListingRepository;
    private readonly INotificationService _notificationService;

    public OrderService(
        IOrderRepository orderRepository,
        ICropListingRepository cropListingRepository,
        INotificationService notificationService)
    {
        _orderRepository = orderRepository;
        _cropListingRepository = cropListingRepository;
        _notificationService = notificationService;
    }

    // ==========================================
    // BUYER CREATES A NEW ORDER
    // ==========================================
    public async Task<OrderResponse> CreateOrderAsync(
        CreateOrderRequest request,
        string buyerId)
    {
        var cropListing = await _cropListingRepository
            .GetByIdAsync(request.CropListingId);

        if (cropListing == null ||
            !cropListing.IsActive ||
            cropListing.Status != "Available")
        {
            throw new InvalidOperationException(
                "Crop listing is not available.");
        }

        if (request.Quantity <= 0)
        {
            throw new InvalidOperationException(
                "Order quantity must be greater than zero.");
        }

        if (request.Quantity > cropListing.Quantity)
        {
            throw new InvalidOperationException(
                "Requested quantity exceeds available stock.");
        }

        decimal totalAmount =
            request.Quantity * cropListing.PricePerUnit;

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

        // Reduce available crop quantity.
        cropListing.Quantity -= request.Quantity;

        await _cropListingRepository.UpdateAsync(cropListing);

        // Save order.
        var createdOrder = await _orderRepository.AddAsync(order);

        // Notify farmer.
        await _notificationService.CreateAsync(
            cropListing.FarmerId,
            "New Order Received",
            $"You received a new order for {cropListing.CropName}. " +
            $"Quantity: {request.Quantity} {cropListing.Unit}.",
            "Order");

        return MapToResponse(createdOrder, cropListing);
    }

    // ==========================================
    // BUYER VIEWS THEIR ORDERS
    // ==========================================
    public async Task<IEnumerable<OrderResponse>> GetBuyerOrdersAsync(
        string buyerId)
    {
        var orders = await _orderRepository.GetByBuyerIdAsync(buyerId);

        return orders.Select(order =>
            MapToResponse(order, order.CropListing!));
    }

    // ==========================================
    // FARMER VIEWS THEIR ORDERS
    // ==========================================
    public async Task<IEnumerable<OrderResponse>> GetFarmerOrdersAsync(
        string farmerId)
    {
        var orders = await _orderRepository.GetByFarmerIdAsync(farmerId);

        return orders.Select(order =>
            MapToResponse(order, order.CropListing!));
    }

    // ==========================================
    // FARMER UPDATES ORDER STATUS
    // ==========================================
    public async Task<OrderResponse?> UpdateOrderStatusAsync(
        int orderId,
        string status,
        string farmerId)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null || order.CropListing == null)
        {
            return null;
        }

        if (order.CropListing.FarmerId != farmerId)
        {
            return null;
        }

        var allowedStatuses = new[]
        {
            "Confirmed",
            "Shipped",
            "Delivered"
        };

        var validStatus = allowedStatuses.FirstOrDefault(
            s => s.Equals(
                status?.Trim(),
                StringComparison.OrdinalIgnoreCase));

        if (validStatus == null)
        {
            throw new InvalidOperationException(
                "Invalid order status.");
        }

        var statusOrder = new Dictionary<string, int>
        {
            { "Pending", 0 },
            { "Confirmed", 1 },
            { "Shipped", 2 },
            { "Delivered", 3 }
        };

        if (!statusOrder.ContainsKey(order.Status) ||
            statusOrder[validStatus] <= statusOrder[order.Status])
        {
            throw new InvalidOperationException(
                "Invalid order status transition.");
        }

        order.Status = validStatus;

        await _orderRepository.UpdateAsync(order);

        // Notify buyer.
        await _notificationService.CreateAsync(
            order.BuyerId,
            "Order Status Updated",
            $"Your order for {order.CropListing.CropName} " +
            $"is now {validStatus}.",
            "Order");

        return MapToResponse(order, order.CropListing);
    }

    // ==========================================
    // CONVERT ENTITY INTO RESPONSE DTO
    // ==========================================
    private static OrderResponse MapToResponse(
        Order order,
        CropListing cropListing)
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

    // ==========================================
    // BUYER CANCELS ORDER
    // ==========================================
    public async Task<OrderResponse?> CancelOrderAsync(
        int orderId,
        string buyerId)
    {
        return await CancelPendingOrderAsync(orderId, buyerId);
    }

    // ==========================================
    // COMMON ORDER CANCELLATION METHOD
    // ==========================================
    private async Task<OrderResponse?> CancelPendingOrderAsync(
        int orderId,
        string? buyerId = null)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null || order.CropListing == null)
        {
            return null;
        }

        // Verify buyer ownership when cancellation is requested by buyer.
        if (buyerId != null && order.BuyerId != buyerId)
        {
            return null;
        }

        if (order.Status != "Pending")
        {
            throw new InvalidOperationException(
                "Only pending orders can be cancelled.");
        }

        var cropListing = order.CropListing;

        // Restore crop quantity.
        cropListing.Quantity += order.Quantity;

        order.Status = "Cancelled";

        await _cropListingRepository.UpdateAsync(cropListing);
        await _orderRepository.UpdateAsync(order);

        // Notify farmer.
        await _notificationService.CreateAsync(
            cropListing.FarmerId,
            "Order Cancelled",
            $"An order for {cropListing.CropName} has been cancelled.",
            "Order");

        // If buyerId is null, this cancellation was requested by admin.
        // Notify buyer as well.
        if (buyerId == null)
        {
            await _notificationService.CreateAsync(
                order.BuyerId,
                "Order Cancelled",
                $"Your order for {cropListing.CropName} " +
                "was cancelled by an administrator.",
                "Order");
        }

        return MapToResponse(order, cropListing);
    }

    // ==========================================
    // BUYER VIEWS A SINGLE ORDER
    // ==========================================
    public async Task<OrderResponse?> GetBuyerOrderByIdAsync(
        int orderId,
        string buyerId)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null || order.CropListing == null)
        {
            return null;
        }

        if (order.BuyerId != buyerId)
        {
            return null;
        }

        return MapToResponse(order, order.CropListing);
    }

    // ==========================================
    // FARMER VIEWS A SINGLE ORDER
    // ==========================================
    public async Task<OrderResponse?> GetFarmerOrderByIdAsync(
        int orderId,
        string farmerId)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null || order.CropListing == null)
        {
            return null;
        }

        if (order.CropListing.FarmerId != farmerId)
        {
            return null;
        }

        return MapToResponse(order, order.CropListing);
    }

    // ==========================================
    // ADMIN VIEWS ALL ORDERS
    // ==========================================
    public async Task<IEnumerable<AdminOrderResponse>> GetAdminOrdersAsync(
        string? search,
        string? status)
    {
        return await _orderRepository.GetAllForAdminAsync(
            search,
            status);
    }

    // ==========================================
    // ADMIN UPDATES ORDER STATUS
    // ==========================================
    public async Task<OrderResponse?> UpdateAdminOrderStatusAsync(
        int orderId,
        string status)
    {
        var order = await _orderRepository.GetByIdAsync(orderId);

        if (order == null || order.CropListing == null)
        {
            return null;
        }

        var allowedStatuses = new[]
        {
            "Confirmed",
            "Shipped",
            "Delivered",
            "Cancelled"
        };

        var validStatus = allowedStatuses.FirstOrDefault(
            s => s.Equals(
                status?.Trim(),
                StringComparison.OrdinalIgnoreCase));

        if (validStatus == null)
        {
            throw new InvalidOperationException(
                "Invalid order status.");
        }

        // Use common cancellation method to restore stock.
        if (validStatus == "Cancelled")
        {
            return await CancelPendingOrderAsync(orderId);
        }

        var statusOrder = new Dictionary<string, int>
        {
            { "Pending", 0 },
            { "Confirmed", 1 },
            { "Shipped", 2 },
            { "Delivered", 3 }
        };

        if (!statusOrder.ContainsKey(order.Status) ||
            statusOrder[validStatus] != statusOrder[order.Status] + 1)
        {
            throw new InvalidOperationException(
                "Invalid order status transition.");
        }

        order.Status = validStatus;

        await _orderRepository.UpdateAsync(order);

        // Notify buyer.
        await _notificationService.CreateAsync(
            order.BuyerId,
            "Order Status Updated",
            $"Your order for {order.CropListing.CropName} " +
            $"was updated to {validStatus} by an administrator.",
            "Order");

        // Notify farmer.
        await _notificationService.CreateAsync(
            order.CropListing.FarmerId,
            "Order Status Updated",
            $"The order for {order.CropListing.CropName} " +
            $"was updated to {validStatus} by an administrator.",
            "Order");

        return MapToResponse(order, order.CropListing);
    }
}
