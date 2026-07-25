using System.ComponentModel.DataAnnotations;
using CameraRental.Api.Entities;

namespace CameraRental.Api.Dtos;

// ---------- Request: tạo đơn (guest booking, public) ----------

public class CreateOrderItemRequestDto
{
    [Required]
    public int EquipmentId { get; set; }

    [Required]
    public DateOnly StartDate { get; set; }

    [Required]
    public DateOnly EndDate { get; set; }
}

public class CreateOrderRequestDto
{
    [Required, MaxLength(150)]
    public string CustomerName { get; set; } = null!;

    [Required, MaxLength(20)]
    public string CustomerPhone { get; set; } = null!;

    [MaxLength(150)]
    public string? CustomerEmail { get; set; }

    [Required]
    public PaymentMethod PaymentMethod { get; set; }

    public string? Note { get; set; }

    [Required, MinLength(1)]
    public List<CreateOrderItemRequestDto> Items { get; set; } = new();
}

// ---------- Response: item / payment ----------

public record OrderItemDto(
    int Id,
    int EquipmentId,
    string EquipmentName,
    DateOnly StartDate,
    DateOnly EndDate,
    decimal Price,
    decimal Deposit,
    OrderItemStatus ItemStatus);

public record PaymentDto(
    int Id,
    decimal Amount,
    PaymentMethod Method,
    DateTime ConfirmedByAdminAt,
    string? Note);

// ---------- Response: đơn hàng ----------

/// <summary>Trả về ngay sau khi khách đặt lịch — không chứa field admin-only (Customer.Source).</summary>
public record OrderPublicDto(
    int Id,
    string OrderCode,
    string CustomerName,
    string CustomerPhone,
    PaymentMethod PaymentMethod,
    decimal TotalAmount,
    OrderStatus Status,
    DateTime CreatedAt,
    IReadOnlyList<OrderItemDto> Items);

/// <summary>Dùng cho các màn admin (danh sách / chi tiết) — có đầy đủ thông tin khách kể cả Source.</summary>
public record OrderDto(
    int Id,
    string OrderCode,
    CustomerDto Customer,
    PaymentMethod PaymentMethod,
    PaymentStatus PaymentStatus,
    DepositStatus DepositStatus,
    decimal TotalAmount,
    string? Note,
    OrderStatus Status,
    DateTime CreatedAt,
    IReadOnlyList<OrderItemDto> Items,
    IReadOnlyList<PaymentDto> Payments);

public record OrderSummaryDto(
    int Id,
    string OrderCode,
    string CustomerName,
    string CustomerPhone,
    decimal TotalAmount,
    OrderStatus Status,
    PaymentStatus PaymentStatus,
    DateTime CreatedAt,
    bool IsBlacklisted);

// ---------- Requests: các bước trong luồng xác nhận (admin) ----------

/// <summary>
/// Bước "kiểm tra đã nhận tiền → payment_status = paid" + tuỳ chọn gán nguồn khách
/// nếu Customer.Source đang null (mục 5 trong claude.md).
/// </summary>
public class ConfirmPaymentRequestDto
{
    [Required]
    public PaymentStatus PaymentStatus { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? AmountReceived { get; set; }

    public string? Note { get; set; }

    /// <summary>Chỉ admin thấy/điền field này; null nghĩa là giữ nguyên source hiện có của khách.</summary>
    public CustomerSource? CustomerSource { get; set; }
}

public class ReturnOrderItemRequestDto
{
    [Required]
    public DepositStatus DepositStatus { get; set; }
}
