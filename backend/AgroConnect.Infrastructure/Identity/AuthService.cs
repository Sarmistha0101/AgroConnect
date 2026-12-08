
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
        var user = await _userManager.FindByEmailAsync(
            request.Email);

        if (user == null)
        {
            throw new ArgumentException(
                "Invalid email or password.");
        }

        var isPasswordValid = await _userManager.CheckPasswordAsync(
            user,
            request.Password);

        if (!isPasswordValid)
        {
            throw new ArgumentException(
                "Invalid email or password.");
        }

        var roles = await _userManager.GetRolesAsync(user);

        var token = await _jwtTokenService.GenerateTokenAsync(
            user.Id,
            user.Email!,
            user.FullName,
            roles);

        var expiresAt = DateTime.UtcNow.AddMinutes(
            _jwtSettings.ExpiryInMinutes);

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

    // CHANGE PASSWORD
    public async Task ChangePasswordAsync(
        string userId,
        ChangePasswordRequest request)
    {
        // 1. Find the currently authenticated user
        var user = await _userManager.FindByIdAsync(userId);

        if (user == null)
        {
            throw new ArgumentException("User not found.");
        }

        // 2. Verify current password and update it
        var result = await _userManager.ChangePasswordAsync(
            user,
            request.CurrentPassword,
            request.NewPassword);

        // 3. Handle password validation errors
        if (!result.Succeeded)
        {
            var errors = string.Join(
                "; ",
                result.Errors.Select(error => error.Description));

            throw new ArgumentException(errors);
        }
    }
}
