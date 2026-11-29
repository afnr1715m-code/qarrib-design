import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle2, Store } from "lucide-react";
import { useOrdersStore } from "../../store/ordersStore";
import { formatSar } from "../../lib/pricing";
import Button from "../../components/ui/Button";
import NotFoundScreen from "../NotFoundScreen";

export default function CheckoutSuccessScreen() {
  const { orderGroupId } = useParams<{ orderGroupId: string }>();
  const navigate = useNavigate();
  const orders = useOrdersStore((s) => s.orders).filter((o) => o.orderGroupId === orderGroupId);

  if (orders.length === 0) return <NotFoundScreen />;

  const total = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="flex h-full flex-col justify-between px-6 py-10 text-center">
      <div className="flex w-full flex-1 flex-col items-center justify-center gap-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <CheckCircle2 size={40} strokeWidth={1.75} />
        </div>
        <h1 className="text-h1 text-ink">تم إرسال طلبك!</h1>
        <p className="text-body-sm max-w-xs text-ink-muted">
          {orders.length > 1
            ? `تم إرسال طلبك إلى ${orders.length} متاجر، وسنعلمك بكل تحديث.`
            : "تم استلام طلبك وسنعلمك بكل تحديث."}
        </p>

        <div className="mt-2 flex w-full flex-col gap-2.5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between rounded-2xl border border-line bg-white p-3.5 text-start"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-warm-beige text-deep-green">
                  <Store size={14} />
                </span>
                <span className="text-body-sm font-semibold text-ink">{order.businessName}</span>
              </div>
              <span className="text-body-sm font-bold text-deep-green">{formatSar(order.total)}</span>
            </div>
          ))}
        </div>

        {orders.length > 1 && (
          <p className="text-body-sm font-semibold text-ink">الإجمالي: {formatSar(total)}</p>
        )}
      </div>

      <div className="flex w-full flex-col gap-2.5">
        <Button variant="primary" size="lg" fullWidth onClick={() => navigate("/orders")}>
          عرض طلباتي
        </Button>
        <Button variant="outline" size="lg" fullWidth onClick={() => navigate("/")}>
          متابعة التسوق
        </Button>
      </div>
    </div>
  );
}
