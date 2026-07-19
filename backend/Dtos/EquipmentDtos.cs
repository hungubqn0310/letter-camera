using System.ComponentModel.DataAnnotations;
using CameraRental.Api.Entities;

namespace CameraRental.Api.Dtos;

public record EquipmentDto(
    int Id,
    string Name,
    EquipmentCategory Category,
    string? Brand,
    string? Description,
    string? ImageUrl,
    decimal PricePerDay,
    decimal DepositAmount,
    EquipmentStatus Status,
    DateTime CreatedAt);

public record BookedDateRangeDto(DateOnly StartDate, DateOnly EndDate);

public class EquipmentCreateDto
{
    [Required, MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required]
    public EquipmentCategory Category { get; set; }

    [MaxLength(100)]
    public string? Brand { get; set; }

    public string? Description { get; set; }
    public string? ImageUrl { get; set; }

    [Range(0, double.MaxValue)]
    public decimal PricePerDay { get; set; }

    [Range(0, double.MaxValue)]
    public decimal DepositAmount { get; set; }
}

public class EquipmentUpdateDto : EquipmentCreateDto
{
    [Required]
    public EquipmentStatus Status { get; set; }
}
