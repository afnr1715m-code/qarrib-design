import type { CartItem } from "../types/domain";
import { businessSubtotal, deliveryFeeFor, couponDiscountRate } from "./pricing";

export interface CartGroup {
  businessId: string;
  businessName: string;
  businessLogo: string;
  shippingMode: "local" | "nationwide";
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
}

export function groupCartByBusiness(items: CartItem[]): CartGroup[] {
  const map = new Map<string, CartItem[]>();
  for (const item of items) {
    const list = map.get(item.businessId) ?? [];
    list.push(item);
    map.set(item.businessId, list);
  }

  return Array.from(map.entries()).map(([businessId, groupItems]) => {
    const subtotal = businessSubtotal(groupItems);
    return {
      businessId,
      businessName: groupItems[0].businessName,
      businessLogo: groupItems[0].businessLogo,
      shippingMode: groupItems.every((i) => i.shipping === "nationwide") ? "nationwide" : "local",
      items: groupItems,
      subtotal,
      deliveryFee: deliveryFeeFor(groupItems),
    };
  });
}

export function cartTotals(items: CartItem[], couponCode: string | null) {
  const groups = groupCartByBusiness(items);
  const subtotal = groups.reduce((sum, g) => sum + g.subtotal, 0);
  const deliveryFees = groups.reduce((sum, g) => sum + g.deliveryFee, 0);
  const discountRate = couponDiscountRate(couponCode);
  const discount = Math.round(subtotal * discountRate * 100) / 100;
  const total = subtotal + deliveryFees - discount;
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { groups, subtotal, deliveryFees, discount, total, itemCount };
}
