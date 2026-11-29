import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address, Order, OrderRating, ReportedProblem } from "../types/domain";
import type { CartGroup } from "../lib/cart";
import { makeId } from "../lib/id";
import { nextStatus } from "../lib/orderStatus";
import { MOCK_ORDERS } from "../data/mockSeed";

const MOCK_COURIERS = [
  { name: "سعيد الدوسري", phone: "+966 50 123 4567" },
  { name: "فيصل المطيري", phone: "+966 55 987 6543" },
  { name: "ياسر الحربي", phone: "+966 54 456 7890" },
];

interface PlaceOrderInput {
  groups: CartGroup[];
  address: Address;
  paymentMethodLabel: string;
  deliveryTiming: "now" | { scheduledFor: string };
  discount: number;
}

interface OrdersState {
  orders: Order[];
  placeOrderFromCart: (input: PlaceOrderInput) => string;
  advanceStatus: (orderId: string) => void;
  setRating: (orderId: string, rating: OrderRating) => void;
  setReportedProblem: (orderId: string, problem: ReportedProblem) => void;
  getById: (orderId: string) => Order | undefined;
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: MOCK_ORDERS,

      placeOrderFromCart: ({ groups, address, paymentMethodLabel, deliveryTiming, discount }) => {
        const groupId = makeId("group");
        const now = new Date().toISOString();
        const newOrders: Order[] = groups.map((group) => {
          return {
            id: makeId("order"),
            orderGroupId: groupId,
            businessId: group.businessId,
            businessName: group.businessName,
            businessLogo: group.businessLogo,
            items: group.items.map((i) => ({
              productId: i.productId,
              name: i.name,
              image: i.image,
              price: i.price,
              quantity: i.quantity,
              note: i.note,
              variantSelections: i.variantSelections,
            })),
            status: "placed",
            statusHistory: [{ status: "placed", at: now }],
            shippingMode: group.shippingMode,
            deliveryTiming,
            addressSnapshot: address,
            paymentMethodLabel,
            subtotal: group.subtotal,
            deliveryFee: group.deliveryFee,
            discount: Math.round((discount / groups.length) * 100) / 100,
            total: group.subtotal + group.deliveryFee - discount / groups.length,
            placedAt: now,
          };
        });
        set({ orders: [...newOrders, ...get().orders] });
        return groupId;
      },

      advanceStatus: (orderId) => {
        set({
          orders: get().orders.map((order) => {
            if (order.id !== orderId) return order;
            const next = nextStatus(order.status);
            if (!next) return order;
            const now = new Date().toISOString();
            const courier =
              next === "delivering" && order.shippingMode === "local" && !order.courier
                ? { ...MOCK_COURIERS[Math.floor(Math.random() * MOCK_COURIERS.length)], etaLabel: "خلال ٢٠ دقيقة" }
                : order.courier;
            return {
              ...order,
              status: next,
              statusHistory: [...order.statusHistory, { status: next, at: now }],
              courier,
            };
          }),
        });
      },

      setRating: (orderId, rating) =>
        set({ orders: get().orders.map((o) => (o.id === orderId ? { ...o, rating } : o)) }),

      setReportedProblem: (orderId, problem) =>
        set({ orders: get().orders.map((o) => (o.id === orderId ? { ...o, reportedProblem: problem } : o)) }),

      getById: (orderId) => get().orders.find((o) => o.id === orderId),
    }),
    { name: "qarrib.orders" }
  )
);
