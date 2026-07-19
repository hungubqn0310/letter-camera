using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using CameraRental.Api.Common;
using CameraRental.Api.Dtos;
using CameraRental.Api.Repositories;
using Microsoft.IdentityModel.Tokens;

namespace CameraRental.Api.Services;

public class AuthService : IAuthService
{
    private readonly IAdminRepository _adminRepo;
    private readonly IConfiguration _config;

    public AuthService(IAdminRepository adminRepo, IConfiguration config)
    {
        _adminRepo = adminRepo;
        _config = config;
    }

    public async Task<LoginResponseDto> LoginAsync(LoginRequestDto dto)
    {
        var admin = await _adminRepo.GetByUsernameAsync(dto.Username);

        if (admin is null || !BCrypt.Net.BCrypt.Verify(dto.Password, admin.PasswordHash))
        {
            throw new UnauthorizedAppException("Sai tên đăng nhập hoặc mật khẩu.");
        }

        var jwtKey = _config["Jwt:Key"]
            ?? throw new InvalidOperationException("Thiếu cấu hình Jwt:Key.");
        var issuer = _config["Jwt:Issuer"] ?? "CameraRentalApi";
        var audience = _config["Jwt:Audience"] ?? "CameraRentalClient";
        var expiryMinutes = int.TryParse(_config["Jwt:ExpiryMinutes"], out var m) ? m : 120;

        var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, admin.Id.ToString()),
            new Claim(ClaimTypes.Name, admin.Username),
            new Claim(ClaimTypes.Role, "Admin")
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);

        var tokenString = new JwtSecurityTokenHandler().WriteToken(token);
        return new LoginResponseDto(tokenString, expiresAt);
    }
}
