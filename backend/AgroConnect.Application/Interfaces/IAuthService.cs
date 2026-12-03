
using AgroConnect.Application.DTOs.Auth;

namespace AgroConnect.Application.Interfaces;

public interface IAuthService
{
    // Register a new user
    Task<RegisterResponse> RegisterAsync(RegisterRequest request);

    // Login an existing user
    Task<LoginResponse> LoginAsync(LoginRequest request);
}
