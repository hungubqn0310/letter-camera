import axios from "axios";
import { clearSession, getSession } from "./authStorage";
import type {
  ApiError,
  BlacklistCreateRequest,
  BlacklistEntry,
  BookedDateRange,
  ConfirmPaymentRequest,
  CreateOrderRequest,
  Customer,
  Equipment,
  EquipmentCategory,
  EquipmentFormValues,
  EquipmentStatus,
  OrderDto,
  OrderPublicDto,
  OrderStatus,
  OrderSummaryDto,
  ReturnOrderItemRequest
} from "../types";

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL
});

api.interceptors.request.use((config) => {
  const session = getSession();
  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data?.error ?? "Không thể kết nối tới máy chủ.";
  }
  return "Đã có lỗi không xác định.";
}

export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ token: string; expiresAt: string }>("/api/auth/login", { username, password })
};

export const equipmentApi = {
  list: (status?: EquipmentStatus, category?: EquipmentCategory) =>
    api.get<Equipment[]>("/api/equipment", { params: { status, category } }),
  get: (id: number) => api.get<Equipment>(`/api/equipment/${id}`),
  bookedDates: (id: number) => api.get<BookedDateRange[]>(`/api/equipment/${id}/booked-dates`),
  create: (values: EquipmentFormValues) => api.post<Equipment>("/api/equipment", values),
  update: (id: number, values: EquipmentFormValues) =>
    api.put<Equipment>(`/api/equipment/${id}`, values),
  remove: (id: number) => api.delete(`/api/equipment/${id}`)
};

export const customerApi = {
  list: () => api.get<Customer[]>("/api/customers"),
  get: (id: number) => api.get<Customer>(`/api/customers/${id}`),
  updateSource: (id: number, source: Customer["source"]) =>
    api.patch<Customer>(`/api/customers/${id}/source`, { source })
};

export const orderApi = {
  create: (dto: CreateOrderRequest) => api.post<OrderPublicDto>("/api/orders", dto),
  list: (status?: OrderStatus) => api.get<OrderSummaryDto[]>("/api/orders", { params: { status } }),
  listDetailed: (status?: OrderStatus) =>
    api.get<OrderDto[]>("/api/orders/detailed", { params: { status } }),
  get: (id: number) => api.get<OrderDto>(`/api/orders/${id}`),
  confirmPayment: (id: number, dto: ConfirmPaymentRequest) =>
    api.patch<OrderDto>(`/api/orders/${id}/payment`, dto),
  confirm: (id: number) => api.patch<OrderDto>(`/api/orders/${id}/confirm`),
  cancel: (id: number) => api.patch<OrderDto>(`/api/orders/${id}/cancel`),
  remove: (id: number) => api.delete(`/api/orders/${id}`)
};

export const orderItemApi = {
  pickup: (id: number) => api.patch<OrderDto>(`/api/order-items/${id}/pickup`),
  returnItem: (id: number, dto: ReturnOrderItemRequest) =>
    api.patch<OrderDto>(`/api/order-items/${id}/return`, dto)
};

export const blacklistApi = {
  list: () => api.get<BlacklistEntry[]>("/api/blacklist"),
  create: (dto: BlacklistCreateRequest) => api.post<BlacklistEntry>("/api/blacklist", dto),
  remove: (id: number) => api.delete(`/api/blacklist/${id}`)
};

export default api;
