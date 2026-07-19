// Khớp với quy tắc tính giá bên backend (CameraRental.Api.Services.OrderService).
export const LONG_RENTAL_DISCOUNT_MIN_DAYS = 3;
export const LONG_RENTAL_DISCOUNT_RATE = 0.15;

export function calculateRentalPrice(pricePerDay: number, days: number) {
  const base = pricePerDay * days;
  if (days >= LONG_RENTAL_DISCOUNT_MIN_DAYS) {
    return { total: Math.round(base * (1 - LONG_RENTAL_DISCOUNT_RATE)), discounted: true };
  }
  return { total: base, discounted: false };
}
