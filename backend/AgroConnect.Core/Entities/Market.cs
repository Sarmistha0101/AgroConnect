namespace AgroConnect.Core.Entities;

public class Market
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string State { get; set; } = string.Empty;

    public string District { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<MarketPrice> MarketPrices { get; set; }
        = new List<MarketPrice>();
}
