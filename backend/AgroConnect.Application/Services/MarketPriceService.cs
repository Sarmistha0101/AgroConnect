
using AgroConnect.Application.DTOs.MarketPrices;
using AgroConnect.Application.Interfaces;
using AgroConnect.Core.Entities;

namespace AgroConnect.Application.Services;

public class MarketPriceService : IMarketPriceService
{
    private readonly IMarketRepository _marketRepository;
    private readonly IMarketPriceRepository _priceRepository;
    private readonly IPriceAlertRepository _priceAlertRepository;
    private readonly INotificationService _notificationService;

    public MarketPriceService(
        IMarketRepository marketRepository,
        IMarketPriceRepository priceRepository,
        IPriceAlertRepository priceAlertRepository,
        INotificationService notificationService)
    {
        _marketRepository = marketRepository;
        _priceRepository = priceRepository;
        _priceAlertRepository = priceAlertRepository;
        _notificationService = notificationService;
    }

    public async Task<MarketResponse> CreateMarketAsync(
        CreateMarketRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.State) ||
            string.IsNullOrWhiteSpace(request.District))
        {
            throw new ArgumentException(
                "Market name, state and district are required.");
        }

        var market = new Market
        {
            Name = request.Name.Trim(),
            State = request.State.Trim(),
            District = request.District.Trim(),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var created = await _marketRepository.AddAsync(market);

        return MapMarket(created);
    }

    public async Task<IEnumerable<MarketResponse>> GetMarketsAsync()
    {
        var markets = await _marketRepository.GetAllAsync();

        return markets.Select(MapMarket);
    }

    public async Task<MarketPriceResponse> CreatePriceAsync(
        CreateMarketPriceRequest request)
    {
        if (request.MarketId <= 0 ||
            request.CropCategoryId <= 0)
        {
            throw new ArgumentException(
                "A valid market and crop category are required.");
        }

        if (request.MinimumPrice < 0 ||
            request.MaximumPrice < 0 ||
            request.ModalPrice < 0)
        {
            throw new ArgumentException(
                "Prices cannot be negative.");
        }

        if (request.MinimumPrice > request.ModalPrice ||
            request.ModalPrice > request.MaximumPrice)
        {
            throw new ArgumentException(
                "Prices must satisfy MinimumPrice <= ModalPrice <= MaximumPrice.");
        }

        if (string.IsNullOrWhiteSpace(request.PriceUnit) ||
            string.IsNullOrWhiteSpace(request.DataSource))
        {
            throw new ArgumentException(
                "Price unit and data source are required.");
        }

        if (request.ArrivalDate == default)
        {
            throw new ArgumentException(
                "A valid arrival date is required.");
        }

        var market = await _marketRepository.GetByIdAsync(
            request.MarketId);

        if (market == null || !market.IsActive)
        {
            throw new ArgumentException(
                "Market not found or inactive.");
        }

        var price = new MarketPrice
        {
            MarketId = request.MarketId,
            CropCategoryId = request.CropCategoryId,
            MinimumPrice = request.MinimumPrice,
            MaximumPrice = request.MaximumPrice,
            ModalPrice = request.ModalPrice,
            PriceUnit = request.PriceUnit.Trim(),
            ArrivalDate = request.ArrivalDate,
            DataSource = request.DataSource.Trim(),
            RecordedAt = DateTime.UtcNow
        };

        // 1. Save the new market price.
        var created = await _priceRepository.AddAsync(price);

        // 2. Find active alerts for this crop category.
        var activeAlerts =
            await _priceAlertRepository.GetActiveByCropCategoryIdAsync(
                request.CropCategoryId);

        // 3. Check every farmer's alert.
        foreach (var alert in activeAlerts)
        {
            bool conditionMet = alert.Condition switch
            {
                "AtOrAbove" =>
                    created.ModalPrice >= alert.TargetPrice,

                "AtOrBelow" =>
                    created.ModalPrice <= alert.TargetPrice,

                _ => false
            };

            if (!conditionMet)
            {
                continue;
            }

            // 4. Mark the alert as triggered.
            alert.IsActive = false;
            alert.TriggeredAt = DateTime.UtcNow;

            var updatedAlert =
                await _priceAlertRepository.UpdateAsync(alert);

            if (updatedAlert == null)
            {
                continue;
            }

            // 5. Prepare the notification message.
            var conditionText = alert.Condition == "AtOrAbove"
                ? "at or above"
                : "at or below";

            var notificationMessage =
                $"Your price alert for {alert.CropCategory.Name} " +
                $"has been triggered. The latest modal price at " +
                $"{market.Name}, {market.District}, {market.State} " +
                $"is ₹{created.ModalPrice} per {created.PriceUnit}. " +
                $"Your target price was {conditionText} " +
                $"₹{alert.TargetPrice}.";

            // 6. Save and broadcast the notification.
            // The NotificationService checks the farmer's
            // PriceAlerts preference before saving or broadcasting.
            await _notificationService.CreateAsync(
                alert.FarmerId,
                "Price Alert Triggered",
                notificationMessage,
                "Price");
        }

        // 7. Retrieve the saved market price.
        var savedPrice = await _priceRepository.GetByIdAsync(
            created.Id);

        if (savedPrice == null)
        {
            throw new InvalidOperationException(
                "The saved market price could not be retrieved.");
        }

        return MapPrice(savedPrice);
    }

    public async Task<IEnumerable<MarketPriceResponse>> GetPricesAsync(
        int? cropCategoryId,
        int? marketId,
        string? state,
        string? district,
        DateTime? fromDate,
        DateTime? toDate)
    {
        if (fromDate.HasValue &&
            toDate.HasValue &&
            fromDate.Value.Date > toDate.Value.Date)
        {
            throw new ArgumentException(
                "From date cannot be later than To date.");
        }

        var prices = await _priceRepository.GetByFiltersAsync(
            cropCategoryId,
            marketId,
            state,
            district,
            fromDate,
            toDate);

        return prices.Select(MapPrice);
    }

    private static MarketResponse MapMarket(Market market)
    {
        return new MarketResponse
        {
            Id = market.Id,
            Name = market.Name,
            State = market.State,
            District = market.District
        };
    }

    private static MarketPriceResponse MapPrice(MarketPrice price)
    {
        return new MarketPriceResponse
        {
            Id = price.Id,
            MarketId = price.MarketId,
            MarketName = price.Market.Name,
            State = price.Market.State,
            District = price.Market.District,
            CropCategoryId = price.CropCategoryId,
            CropName = price.CropCategory.Name,
            MinimumPrice = price.MinimumPrice,
            MaximumPrice = price.MaximumPrice,
            ModalPrice = price.ModalPrice,
            PriceUnit = price.PriceUnit,
            ArrivalDate = price.ArrivalDate,
            DataSource = price.DataSource
        };
    }
}
