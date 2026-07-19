using CameraRental.Api.Dtos;

namespace CameraRental.Api.Services;

public interface IAuthService
{
    Task<LoginResponseDto> LoginAsync(LoginRequestDto dto);
}
