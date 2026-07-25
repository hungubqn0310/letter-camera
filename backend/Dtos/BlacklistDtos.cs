using System.ComponentModel.DataAnnotations;

namespace CameraRental.Api.Dtos;

public record BlacklistEntryDto(
    int Id,
    string Name,
    string? IdCardNumber,
    string? Phone,
    string? Note,
    DateTime CreatedAt);

public class BlacklistCreateDto
{
    [Required, MaxLength(150)]
    public string Name { get; set; } = null!;

    [MaxLength(30)]
    public string? IdCardNumber { get; set; }

    [MaxLength(20)]
    public string? Phone { get; set; }

    [MaxLength(500)]
    public string? Note { get; set; }
}
