import type {
  CustomerSource,
  DepositStatus,
  EquipmentCategory,
  EquipmentStatus,
  OrderItemStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus
} from "../types";

export const equipmentCategoryLabels: Record<EquipmentCategory, string> = {
  Camera: "Máy ảnh",
  Lens: "Ống kính",
  Accessory: "Phụ kiện"
};

export const equipmentStatusLabels: Record<EquipmentStatus, string> = {
  Available: "Sẵn sàng",
  Maintenance: "Bảo trì",
  Retired: "Ngừng cho thuê"
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  Qr: "Chuyển khoản (QR)",
  Cash: "Tiền mặt"
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  Unpaid: "Chưa thanh toán",
  Paid: "Đã thanh toán",
  Partial: "Thanh toán 1 phần"
};

export const depositStatusLabels: Record<DepositStatus, string> = {
  NotCollected: "Chưa thu cọc",
  Held: "Đang giữ cọc",
  Refunded: "Đã hoàn cọc",
  Forfeited: "Mất cọc"
};

// Chỉ 2 kết quả hợp lý khi admin trả máy — không cho chọn lại NotCollected/Held ở bước này.
export const returnDepositOptions: DepositStatus[] = ["Refunded", "Forfeited"];

export const orderStatusLabels: Record<OrderStatus, string> = {
  Pending: "Chờ xác nhận",
  Confirmed: "Đã xác nhận",
  Ongoing: "Đang cho thuê",
  Completed: "Hoàn tất",
  Cancelled: "Đã huỷ"
};

export const orderItemStatusLabels: Record<OrderItemStatus, string> = {
  Booked: "Đã đặt",
  PickedUp: "Đã giao máy",
  Returned: "Đã trả máy",
  Overdue: "Quá hạn"
};

export const customerSourceLabels: Record<CustomerSource, string> = {
  Facebook: "Facebook",
  Zalo: "Zalo",
  Referral: "Bạn giới thiệu",
  WalkIn: "Khách vãng lai",
  Other: "Khác"
};

export const orderStatusBadgeClass: Record<OrderStatus, string> = {
  Pending: "bg-orange-100 text-orange-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Ongoing: "bg-brand-navy text-white",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-100 text-red-700"
};

export const equipmentStatusBadgeClass: Record<EquipmentStatus, string> = {
  Available: "bg-emerald-100 text-emerald-700",
  Maintenance: "bg-orange-100 text-orange-700",
  Retired: "bg-gray-100 text-gray-600"
};

export const orderItemStatusBadgeClass: Record<OrderItemStatus, string> = {
  Booked: "bg-gray-100 text-gray-600",
  PickedUp: "bg-blue-100 text-blue-700",
  Returned: "bg-emerald-100 text-emerald-700",
  Overdue: "bg-red-100 text-red-700"
};
