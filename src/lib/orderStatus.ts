import type { OrderStatus } from "../types/domain";

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  "placed",
  "accepted",
  "preparing",
  "ready",
  "delivering",
  "delivered",
];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "تم إرسال الطلب",
  accepted: "تم قبول الطلب",
  preparing: "جاري التجهيز",
  ready: "جاهز للاستلام من المتجر",
  delivering: "جاري التوصيل",
  delivered: "تم التسليم",
};

export function statusIndex(status: OrderStatus): number {
  return ORDER_STATUS_SEQUENCE.indexOf(status);
}

export function isActiveOrder(status: OrderStatus): boolean {
  return status !== "delivered";
}

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = statusIndex(status);
  return i >= 0 && i < ORDER_STATUS_SEQUENCE.length - 1 ? ORDER_STATUS_SEQUENCE[i + 1] : null;
}
