using System.ComponentModel.DataAnnotations;

namespace CameraRental.Api.Dtos;

public class LoginRequestDto
{
    [Required]
    public string Username { get; set; } = null!;

    [Required]
    public string Password { get; set; } = null!;
}

public record LoginResponseDto(string Token, DateTime ExpiresAt);
