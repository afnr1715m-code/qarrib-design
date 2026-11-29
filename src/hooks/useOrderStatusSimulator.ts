import { useEffect } from "react";
import { useOrdersStore } from "../store/ordersStore";
import { isActiveOrder } from "../lib/orderStatus";

/** Demo-only: auto-advances an active order's status every few seconds so the
 * tracking screen feels alive without manual intervention. */
export function useOrderStatusSimulator(orderId: string | undefined) {
  const order = useOrdersStore((s) => (orderId ? s.orders.find((o) => o.id === orderId) : undefined));
  const advanceStatus = useOrdersStore((s) => s.advanceStatus);

  useEffect(() => {
    if (!order || !isActiveOrder(order.status)) return;
    const timer = window.setTimeout(() => advanceStatus(order.id), 5000);
    return () => window.clearTimeout(timer);
  }, [order, advanceStatus]);
}
