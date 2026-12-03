
using AgroConnect.Application.DTOs.Auth;
using AgroConnect.Application.Interfaces;
using AgroConnect.Infrastructure.Settings;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace AgroConnect.Infrastructure.Identity;

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly JwtSettings _jwtSettings;

    private static readonly string[] AllowedRoles =
    {
        "Farmer",
        "Buyer",
        "AgriculturalExpert"
    };

    public AuthService(
        UserManager<ApplicationUser> userManager,
        IJwtTokenService jwtTokenService,
        IOptions<JwtSettings> jwtOptions)
    {
        _userManager = userManager;
        _jwtTokenService = jwtTokenService;
        _jwtSettings = jwtOptions.Value;
    }

    // REGISTER USER
    public async Task<RegisterResponse> RegisterAsync(
        RegisterRequest request)
    {
        var existingUser = await _userManager.FindByEmailAsync(
            request.Email);

        if (existingUser != null)
        {
            throw new ArgumentException(
                "Email is already registered.");
        }

        var selectedRole = AllowedRoles.FirstOrDefault(
            role => role.Equals(
                request.Role,
                StringComparison.OrdinalIgnoreCase));

        if (selectedRole == null)
        {
            throw new ArgumentException(
                "Invalid registration role.");
        }

        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email,
            FullName = request.FullName,
            Address = request.Address,
            CreatedAt = DateTime.UtcNow
        };

        var result = await _userManager.CreateAsync(
            user,
            request.Password);

        if (!result.Succeeded)
        {
            var errors = string.Join(
                "; ",
                result.Errors.Select(error => error.Description));

            throw new ArgumentException(errors);
        }

        var roleResult = await _userManager.AddToRoleAsync(
            user,
            selectedRole);

        if (!roleResult.Succeeded)
        {
            await _userManager.DeleteAsync(user);

            var errors = string.Join(
                "; ",
                roleResult.Errors.Select(error => error.Description));

            throw new InvalidOperationException(
                $"Role assignment failed: {errors}");
        }

        return new RegisterResponse
        {
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email!,
            Role = selectedRole,
            Message = "Registration successful."
        };
    }

    // LOGIN USER
    public async Task<LoginResponse> LoginAsync(
        LoginRequest request)
    {
        // 1. Find user using email
        var user = await _userManager.FindByEmailAsync(
            request.Email);

        if (user == null)
        {
            throw new ArgumentException(
                "Invalid email or password.");
        }

        // 2. Verify password
        var isPasswordValid = await _userManager.CheckPasswordAsync(
            user,
            request.Password);

        if (!isPasswordValid)
        {
            throw new ArgumentException(
                "Invalid email or password.");
        }

        // 3. Get user's assigned roles
        var roles = await _userManager.GetRolesAsync(user);

        // 4. Generate JWT token
        var token = await _jwtTokenService.GenerateTokenAsync(
            user.Id,
            user.Email!,
            user.FullName,
            roles);

        // 5. Calculate token expiration
        var expiresAt = DateTime.UtcNow.AddMinutes(
            _jwtSettings.ExpiryInMinutes);

        // 6. Return login response
        return new LoginResponse
        {
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email!,
            Roles = roles,
            Token = token,
            ExpiresAt = expiresAt,
            Message = "Login successful."
        };
    }
}
