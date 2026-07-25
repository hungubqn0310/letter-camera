// Khớp 1:1 với các enum/DTO bên backend (CameraRental.Api.Dtos / Entities).
// API trả enum dạng chuỗi PascalCase (vd "Facebook", "PickedUp") — xem Program.cs JsonStringEnumConverter.

export type EquipmentCategory = "Camera" | "Lens" | "Accessory";
export type EquipmentStatus = "Available" | "Maintenance" | "Retired";
export type PaymentMethod = "Qr" | "Cash";
export type PaymentStatus = "Unpaid" | "Paid" | "Partial";
export type DepositStatus = "NotCollected" | "Held" | "Refunded" | "Forfeited";
export type OrderStatus = "Pending" | "Confirmed" | "Ongoing" | "Completed" | "Cancelled";
export type OrderItemStatus = "Booked" | "PickedUp" | "Returned" | "Overdue";
export type CustomerSource = "Facebook" | "Zalo" | "Referral" | "WalkIn" | "Other";

export interface Equipment {
  id: number;
  name: string;
  category: EquipmentCategory;
  brand: string | null;
  description: string | null;
  imageUrl: string | null;
  pricePerDay: number;
  depositAmount: number;
  status: EquipmentStatus;
  createdAt: string;
}

export interface BookedDateRange {
  startDate: string; // yyyy-MM-dd
  endDate: string;
}

export interface EquipmentFormValues {
  name: string;
  category: EquipmentCategory;
  brand: string;
  description: string;
  imageUrl: string;
  pricePerDay: number;
  depositAmount: number;
  status?: EquipmentStatus;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  idCardNumber: string | null;
  note: string | null;
  source: CustomerSource | null;
  createdAt: string;
  isBlacklisted: boolean;
}

export interface BlacklistEntry {
  id: number;
  name: string;
  idCardNumber: string | null;
  phone: string | null;
  note: string | null;
  createdAt: string;
}

export interface BlacklistCreateRequest {
  name: string;
  idCardNumber?: string | null;
  phone?: string | null;
  note?: string | null;
}

export interface OrderItemDto {
  id: number;
  equipmentId: number;
  equipmentName: string;
  startDate: string;
  endDate: string;
  price: number;
  deposit: number;
  itemStatus: OrderItemStatus;
}

export interface PaymentDto {
  id: number;
  amount: number;
  method: PaymentMethod;
  confirmedByAdminAt: string;
  note: string | null;
}

export interface OrderPublicDto {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemDto[];
}

export interface OrderDto {
  id: number;
  orderCode: string;
  customer: Customer;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  depositStatus: DepositStatus;
  totalAmount: number;
  note: string | null;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemDto[];
  payments: PaymentDto[];
}

export interface OrderSummaryDto {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  isBlacklisted: boolean;
}

export interface CreateOrderItemRequest {
  equipmentId: number;
  startDate: string;
  endDate: string;
}

export interface CreateOrderRequest {
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  paymentMethod: PaymentMethod;
  note?: string | null;
  items: CreateOrderItemRequest[];
}

export interface ConfirmPaymentRequest {
  paymentStatus: PaymentStatus;
  amountReceived?: number | null;
  note?: string | null;
  customerSource?: CustomerSource | null;
}

export interface ReturnOrderItemRequest {
  depositStatus: DepositStatus;
}

export interface ApiError {
  error: string;
}
