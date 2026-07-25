using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;

namespace CameraRental.Api.Services;

public interface IOrderService
{
    /// <summary>Luồng đặt lịch (khách hàng, guest) — tạo Order với status = pending.</summary>
    Task<OrderPublicDto> CreateOrderAsync(CreateOrderRequestDto dto);

    Task<List<OrderSummaryDto>> GetAllAsync(OrderStatus? status);

    /// <summary>Danh sách đơn kèm đầy đủ chi tiết (Items/Equipment/Payments) — dùng cho màn quản lý đơn admin.</summary>
    Task<List<OrderDto>> GetAllDetailedAsync(OrderStatus? status);
    Task<OrderDto> GetByIdAsync(int id);

    /// <summary>Admin xác nhận đã nhận tiền + tuỳ chọn gán nguồn khách (Customer.Source).</summary>
    Task<OrderDto> ConfirmPaymentAsync(int orderId, ConfirmPaymentRequestDto dto);

    /// <summary>Chuyển Order.Status: pending → confirmed.</summary>
    Task<OrderDto> ConfirmOrderAsync(int orderId);

    /// <summary>Giao máy: OrderItem.ItemStatus → picked_up.</summary>
    Task<OrderDto> MarkItemPickedUpAsync(int itemId);

    /// <summary>Nhận lại máy: OrderItem.ItemStatus → returned, cập nhật deposit_status của đơn.</summary>
    Task<OrderDto> MarkItemReturnedAsync(int itemId, ReturnOrderItemRequestDto dto);

    Task<OrderDto> CancelOrderAsync(int orderId);

    /// <summary>Xoá hẳn đơn — dùng cho case cần dọn dữ liệu/đền bù, khác với huỷ đơn (Cancel) thường.</summary>
    Task DeleteOrderAsync(int orderId);
}
