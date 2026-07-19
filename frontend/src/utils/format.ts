import { format, parseISO } from "date-fns";
import { vi } from "date-fns/locale";
import { API_BASE_URL } from "../services/api";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND"
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatDate(isoDate: string): string {
  return format(parseISO(isoDate), "dd/MM/yyyy", { locale: vi });
}

export function formatDateTime(isoDateTime: string): string {
  return format(parseISO(isoDateTime), "dd/MM/yyyy HH:mm", { locale: vi });
}

export function toApiDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

// Ảnh upload local lưu đường dẫn tương đối (vd "/uploads/equipment/x.jpg") để không gãy khi đổi domain deploy.
// URL ngoài (Cloudinary...) admin dán đầy đủ http(s) thì giữ nguyên.
export function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}
