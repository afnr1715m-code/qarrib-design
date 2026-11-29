import { useParams } from "react-router-dom";
import { useOrdersStore } from "../../store/ordersStore";
import { useOrderStatusSimulator } from "../../hooks/useOrderStatusSimulator";
import { ORDER_STATUS_LABEL } from "../../lib/orderStatus";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import StatusTimeline from "../../components/orders/StatusTimeline";
import CourierCard from "../../components/orders/CourierCard";
import ShipmentTimeline from "../../components/orders/ShipmentTimeline";
import NotFoundScreen from "../NotFoundScreen";

export default function OrderTrackingScreen() {
  const { orderId } = useParams<{ orderId: string }>();
  useOrderStatusSimulator(orderId);
  const order = useOrdersStore((s) => s.orders.find((o) => o.id === orderId));

  if (!order) return <NotFoundScreen />;

  return (
    <StackScreen header={<ScreenHeader title="تتبع الطلب" />}>
      <div className="flex flex-col gap-4 px-5 py-4">
        <div className="rounded-2xl bg-light-sage/40 p-3.5 text-center">
          <p className="text-body-sm font-semibold text-deep-green">{ORDER_STATUS_LABEL[order.status]}</p>
        </div>

        {order.shippingMode === "nationwide" ? (
          <ShipmentTimeline order={order} />
        ) : (
          order.courier && <CourierCard courier={order.courier} />
        )}

        <div className="rounded-2xl border border-line bg-white p-4">
          <h2 className="text-h3 mb-3 text-ink">مراحل الطلب</h2>
          <StatusTimeline order={order} />
        </div>
      </div>
    </StackScreen>
  );
}
