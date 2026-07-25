using System.ComponentModel.DataAnnotations;
using CameraRental.Api.Entities;

namespace CameraRental.Api.Dtos;

/// <summary>Dùng cho màn admin — có field Source. Không dùng DTO này cho luồng public/guest.</summary>
public record CustomerDto(
    int Id,
    string Name,
    string Phone,
    string? Email,
    string? IdCardNumber,
    string? Note,
    CustomerSource? Source,
    DateTime CreatedAt,
    bool IsBlacklisted);

public class UpdateCustomerSourceDto
{
    [Required]
    public CustomerSource Source { get; set; }
}
