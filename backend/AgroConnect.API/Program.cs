using AgroConnect.Infrastructure.Services;
using AgroConnect.Application.Interfaces;
using AgroConnect.Application.Services;
using AgroConnect.Infrastructure.Identity;
using AgroConnect.Infrastructure.Persistence;
using AgroConnect.Infrastructure.Repositories;
using AgroConnect.Infrastructure.Settings;

using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using AgroConnect.API.Hubs;

using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// 1. Configure CORS
// ==========================================

var allowedOrigins = builder.Configuration
    .GetSection("AllowedOrigins")
    .Get<string[]>()
    ?? ["http://localhost:5173"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactFrontend", policy =>
    {
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// ==========================================
// 2. Register Controllers
// ==========================================

builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddScoped<INotificationRepository, NotificationRepository>();
builder.Services.AddScoped<INotificationPreferenceRepository, NotificationPreferenceRepository>();
builder.Services.AddScoped<INotificationPreferenceService, NotificationPreferenceService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<INotificationRealtimePublisher, SignalRNotificationPublisher>();
builder.Configuration.GetConnectionString("DefaultConnection");
// ==========================================
// 3. Configure Swagger with JWT Authentication
// ==========================================

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token here."
    });

    options.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = []
        });
});

// ==========================================
// 4. Configure SQL Server Database
// ==========================================

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));

// ==========================================
// 5. Register Data Protection
// ==========================================

builder.Services.AddDataProtection();

// ==========================================
// 6. Configure ASP.NET Core Identity
// ==========================================

builder.Services
    .AddIdentityCore<ApplicationUser>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<ApplicationDbContext>()
    .AddDefaultTokenProviders();

// ==========================================
// 7. Configure JWT Settings
// ==========================================

builder.Services.Configure<JwtSettings>(
    builder.Configuration.GetSection("Jwt"));

// ==========================================
// 8. Register JWT Token Service
// ==========================================

builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();

// ==========================================
// 9. Configure JWT Authentication
// ==========================================

var jwtSettings = builder.Configuration
    .GetSection("Jwt")
    .Get<JwtSettings>()!;

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme =
            JwtBearerDefaults.AuthenticationScheme;

        options.DefaultChallengeScheme =
            JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings.Key)),

            ValidateIssuer = true,
            ValidIssuer = jwtSettings.Issuer,

            ValidateAudience = true,
            ValidAudience = jwtSettings.Audience,

            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];

                var path = context.HttpContext.Request.Path;

                if (!string.IsNullOrEmpty(accessToken) &&
                    path.StartsWithSegments("/hubs/notifications"))
                {
                    context.Token = accessToken;
                }

                return Task.CompletedTask;
            }
        };
    });

// ==========================================
// 10. Register Authorization
// ==========================================

builder.Services.AddAuthorization();

// ==========================================
// 11. Register Repositories
// ==========================================

builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<ICropListingRepository, CropListingRepository>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();
builder.Services.AddScoped<IAdminDashboardRepository, AdminDashboardRepository>();

// Crop Category Dependencies
builder.Services.AddScoped<ICropCategoryRepository, CropCategoryRepository>();
builder.Services.AddScoped<ICropCategoryService, CropCategoryService>();
builder.Services.AddScoped<IProblemReportRepository, ProblemReportRepository>();
// Market Price Intelligence Dependencies
builder.Services.AddScoped<IMarketRepository, MarketRepository>();
builder.Services.AddScoped<IMarketPriceRepository, MarketPriceRepository>();
builder.Services.AddScoped<IPriceAlertRepository, PriceAlertRepository>();
builder.Services.AddScoped<ICropRecommendationRepository, CropRecommendationRepository>();
builder.Services.AddScoped<IMarketPriceService, MarketPriceService>();
builder.Services.AddScoped<IPriceAlertService, PriceAlertService>();
builder.Services.AddScoped<ICropDiseaseHistoryService, CropDiseaseHistoryService>();

// ==========================================
// 12. Register Application Services
// ==========================================

builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ICropListingService, CropListingService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IAdminDashboardService, AdminDashboardService>();
builder.Services.AddScoped<IProblemReportService, ProblemReportService>();
builder.Services.AddScoped<ICropRecommendationService, CropRecommendationService>();

// ==========================================
// 13. Register AI Crop Disease Detection
// ==========================================

builder.Services.AddHttpClient<ICropDiseaseService, CropDiseaseService>(
    client =>
    {
        client.BaseAddress = new Uri(
            builder.Configuration["AIService:BaseUrl"]
            ?? "http://127.0.0.1:8000");

        client.Timeout = TimeSpan.FromMinutes(2);
    });

// ==========================================
// 13. Build Application
// ==========================================

var app = builder.Build();

// ==========================================
// 14. Seed Initial Identity Roles and Admin
// ==========================================

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;

    var roleManager = services
        .GetRequiredService<RoleManager<IdentityRole>>();

    var userManager = services
        .GetRequiredService<UserManager<ApplicationUser>>();

    await IdentitySeeder.SeedRolesAsync(roleManager);

    await IdentitySeeder.SeedAdminUserAsync(
        userManager,
        builder.Configuration);
}

// ==========================================
// 15. Configure HTTP Request Pipeline
// ==========================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseStaticFiles();
// IMPORTANT: CORS must run before Authentication and Authorization.
app.UseCors("ReactFrontend");

app.UseAuthentication();

app.UseAuthorization();

// ==========================================
// 16. Map Controllers
// ==========================================

app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");
// ==========================================
// 17. Run Application
// ==========================================

app.Run();

