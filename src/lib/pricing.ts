import type { CartItem } from "../types/domain";

const LOCAL_DELIVERY_FEE = 15;
const LOCAL_FREE_DELIVERY_THRESHOLD = 150;
const NATIONWIDE_SHIPPING_FEE = 25;

export const VALID_COUPONS: Record<string, number> = {
  "قرب10": 0.1,
};

export function businessSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function deliveryFeeFor(items: CartItem[]): number {
  if (items.length === 0) return 0;
  const isNationwide = items.every((i) => i.shipping === "nationwide");
  if (isNationwide) return NATIONWIDE_SHIPPING_FEE;
  const subtotal = businessSubtotal(items);
  return subtotal >= LOCAL_FREE_DELIVERY_THRESHOLD ? 0 : LOCAL_DELIVERY_FEE;
}

export function couponDiscountRate(code: string | null): number {
  if (!code) return 0;
  return VALID_COUPONS[code.trim()] ?? 0;
}

export function formatSar(amount: number): string {
  return `${Math.round(amount * 100) / 100} ر.س`;
}
