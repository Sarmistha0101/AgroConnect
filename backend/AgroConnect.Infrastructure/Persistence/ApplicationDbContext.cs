
using AgroConnect.Core.Entities;
using AgroConnect.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace AgroConnect.Infrastructure.Persistence;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products { get; set; }

    public DbSet<ProductCategory> ProductCategories { get; set; }

    public DbSet<CropListing> CropListings { get; set; }

    public DbSet<CropCategory> CropCategories { get; set; }

    public DbSet<Order> Orders { get; set; }

    public DbSet<ProblemReport> ProblemReports { get; set; }
    public DbSet<CropDiseasePrediction> CropDiseasePredictions { get; set; }
    public DbSet<Market> Markets { get; set; }

    public DbSet<MarketPrice> MarketPrices { get; set; }

    public DbSet<PriceAlert> PriceAlerts { get; set; }

    public DbSet<CropRecommendation> CropRecommendations { get; set; }

    public DbSet<CropRecommendationItem> CropRecommendationItems { get; set; }

    public DbSet<Notification> Notifications { get; set; }

    public DbSet<NotificationPreference> NotificationPreferences { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

modelBuilder.Entity<NotificationPreference>(entity =>
{
    entity.HasKey(p => p.Id);

    entity.Property(p => p.UserId)
        .IsRequired();

    entity.HasIndex(p => p.UserId)
        .IsUnique();

    entity.HasOne<ApplicationUser>()
        .WithMany()
        .HasForeignKey(p => p.UserId)
        .OnDelete(DeleteBehavior.Cascade);

    entity.Property(p => p.OrderNotifications)
        .HasDefaultValue(true);

    entity.Property(p => p.DiseaseAlerts)
        .HasDefaultValue(true);

    entity.Property(p => p.WeatherAlerts)
        .HasDefaultValue(true);

    entity.Property(p => p.PriceAlerts)
        .HasDefaultValue(true);

    entity.Property(p => p.SystemNotifications)
        .HasDefaultValue(true);
});

        // Product configuration
        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(p => p.Name)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(p => p.Price)
                .HasPrecision(18, 2);

            entity.HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId);
        });

        // ProductCategory configuration
        modelBuilder.Entity<ProductCategory>(entity =>
        {
            entity.Property(c => c.Name)
                .IsRequired()
                .HasMaxLength(100);
        });

        // CropListing configuration
        modelBuilder.Entity<CropListing>(entity =>
        {
            entity.Property(c => c.CropName)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(c => c.Quantity)
                .HasPrecision(18, 2);

            entity.Property(c => c.PricePerUnit)
                .HasPrecision(18, 2);

            entity.Property(c => c.Unit)
                .IsRequired()
                .HasMaxLength(20);

            entity.Property(c => c.Status)
                .IsRequired()
                .HasMaxLength(30);

            entity.Property(c => c.FarmerId)
                .IsRequired();

            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(c => c.FarmerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // CropCategory configuration
        modelBuilder.Entity<CropCategory>(entity =>
        {
            entity.HasKey(c => c.Id);

            entity.Property(c => c.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(c => c.Description)
                .HasMaxLength(500);

            entity.HasMany(c => c.CropListings)
                .WithOne(c => c.CropCategory)
                .HasForeignKey(c => c.CropCategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Order configuration
        modelBuilder.Entity<Order>(entity =>
        {
            entity.Property(o => o.BuyerId)
                .IsRequired();

            entity.Property(o => o.Quantity)
                .HasPrecision(18, 2);

            entity.Property(o => o.PricePerUnit)
                .HasPrecision(18, 2);

            entity.Property(o => o.TotalAmount)
                .HasPrecision(18, 2);

            entity.Property(o => o.Status)
                .IsRequired()
                .HasMaxLength(30);

            entity.HasOne(o => o.CropListing)
                .WithMany()
                .HasForeignKey(o => o.CropListingId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(o => o.BuyerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ProblemReport configuration
        modelBuilder.Entity<ProblemReport>(entity =>
        {
            entity.Property(p => p.FarmerId)
                .IsRequired();

            entity.Property(p => p.CropName)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(p => p.Description)
                .IsRequired()
                .HasMaxLength(2000);

            entity.Property(p => p.ImageUrl)
                .HasMaxLength(500);

            entity.Property(p => p.ExpertResponse)
                .HasMaxLength(2000);

            entity.Property(p => p.Status)
                .IsRequired()
                .HasMaxLength(30);

            // One farmer can submit many problem reports
            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(p => p.FarmerId)
                .OnDelete(DeleteBehavior.Restrict);

            // One expert can handle many problem reports
            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(p => p.ExpertId)
                .OnDelete(DeleteBehavior.Restrict);

            // Optional relationship with AI crop disease prediction
            entity.HasOne(p => p.CropDiseasePrediction)
                .WithMany()
                .HasForeignKey(p => p.CropDiseasePredictionId)
                .OnDelete(DeleteBehavior.Restrict);

            // One AI prediction can have only one expert review request.
            // Multiple ordinary reports can still have a null prediction ID.
            entity.HasIndex(p => p.CropDiseasePredictionId)
                .IsUnique()
                .HasFilter("[CropDiseasePredictionId] IS NOT NULL");
        });

        // CropDiseasePrediction configuration
        modelBuilder.Entity<CropDiseasePrediction>(entity =>
        {
            entity.Property(p => p.FarmerId)
                .IsRequired();

            entity.Property(p => p.ImageFileName)
                .IsRequired()
                .HasMaxLength(255);

            entity.Property(p => p.ImageUrl)
        .IsRequired()
        .HasMaxLength(500);

            entity.Property(p => p.PredictedDisease)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(p => p.Confidence)
                .IsRequired();

            entity.Property(p => p.TopPredictionsJson)
                .IsRequired();

            entity.Property(p => p.CreatedAt)
                .IsRequired();

            // One farmer can have many crop disease predictions
            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(p => p.FarmerId)
                .OnDelete(DeleteBehavior.Restrict);

            // Index for retrieving a farmer's prediction history
            entity.HasIndex(p => new { p.FarmerId, p.CreatedAt });

            entity.Property(p => p.PredictionMargin);

            entity.Property(p => p.NeedsExpertReview);

            entity.Property(p => p.WarningMessage)
                .HasMaxLength(1000);
        });

        // Market configuration
        modelBuilder.Entity<Market>(entity =>
        {
            entity.HasKey(m => m.Id);

            entity.Property(m => m.Name)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(m => m.State)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(m => m.District)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasIndex(m => new { m.Name, m.District, m.State })
                .IsUnique();
        });

        // MarketPrice configuration
        modelBuilder.Entity<MarketPrice>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.MinimumPrice)
                .HasPrecision(18, 2);

            entity.Property(p => p.MaximumPrice)
                .HasPrecision(18, 2);

            entity.Property(p => p.ModalPrice)
                .HasPrecision(18, 2);

            entity.Property(p => p.PriceUnit)
                .IsRequired()
                .HasMaxLength(30);

            entity.Property(p => p.DataSource)
                .IsRequired()
                .HasMaxLength(200);

            entity.HasOne(p => p.Market)
                .WithMany(m => m.MarketPrices)
                .HasForeignKey(p => p.MarketId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(p => p.CropCategory)
                .WithMany()
                .HasForeignKey(p => p.CropCategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(p => new
            {
                p.MarketId,
                p.CropCategoryId,
                p.ArrivalDate
            });
        });

        // PriceAlert configuration
        modelBuilder.Entity<PriceAlert>(entity =>
        {
            entity.HasKey(a => a.Id);

            entity.Property(a => a.FarmerId)
                .IsRequired();

            entity.Property(a => a.TargetPrice)
                .HasPrecision(18, 2);

            entity.Property(a => a.Condition)
                .IsRequired()
                .HasMaxLength(30);

            entity.HasOne(a => a.CropCategory)
                .WithMany()
                .HasForeignKey(a => a.CropCategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(a => a.FarmerId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(a => new { a.FarmerId, a.IsActive });
        });


        // Crop Recommendation configuration
        modelBuilder.Entity<CropRecommendation>(entity =>
        {
            entity.HasKey(r => r.Id);

            entity.Property(r => r.FarmerId)
                .IsRequired();

            entity.Property(r => r.State)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(r => r.District)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(r => r.SoilType)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(r => r.Season)
                .IsRequired()
                .HasMaxLength(50);

            entity.Property(r => r.RecommendationMethod)
                .IsRequired()
                .HasMaxLength(30);

            entity.Property(r => r.SoilPH)
                .HasPrecision(5, 2);

            entity.Property(r => r.Nitrogen)
                .HasPrecision(10, 2);

            entity.Property(r => r.Phosphorus)
                .HasPrecision(10, 2);

            entity.Property(r => r.Potassium)
                .HasPrecision(10, 2);

            entity.Property(r => r.AverageTemperature)
                .HasPrecision(6, 2);

            entity.Property(r => r.Rainfall)
                .HasPrecision(10, 2);

            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(r => r.FarmerId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(r => r.Recommendations)
                .WithOne(i => i.CropRecommendation)
                .HasForeignKey(i => i.CropRecommendationId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(r => new { r.FarmerId, r.CreatedAt });
        });

        // Crop Recommendation Item configuration
        modelBuilder.Entity<CropRecommendationItem>(entity =>
        {
            entity.HasKey(i => i.Id);

            entity.Property(i => i.CropName)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(i => i.SuitabilityScore)
                .HasPrecision(5, 2);

            entity.Property(i => i.Explanation)
                .IsRequired()
                .HasMaxLength(1000);
        });

        // Notification configuration
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(n => n.Id);

            entity.Property(n => n.UserId)
                .IsRequired();

            entity.Property(n => n.Title)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(n => n.Message)
                .IsRequired()
                .HasMaxLength(1000);

            entity.Property(n => n.Type)
                .IsRequired()
                .HasMaxLength(50);

            entity.Property(n => n.IsRead)
                .IsRequired();

            entity.Property(n => n.CreatedAt)
                .IsRequired();

            entity.HasOne<ApplicationUser>()
                .WithMany()
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(n => new { n.UserId, n.IsRead, n.CreatedAt });
        });
    }
}
