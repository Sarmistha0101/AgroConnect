
using AgroConnect.Application.DTOs.Auth;

namespace AgroConnect.Application.Interfaces;

public interface IAuthService
{
    Task<RegisterResponse> RegisterAsync(RegisterRequest request);

    Task<LoginResponse> LoginAsync(LoginRequest request);

    Task ChangePasswordAsync(
        string userId,
        ChangePasswordRequest request);
}
