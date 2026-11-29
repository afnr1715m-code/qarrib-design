import { useParams, useNavigate } from "react-router-dom";
import { MapPin, CreditCard, Navigation, RotateCcw, Star, Flag, AlertCircle } from "lucide-react";
import { useOrdersStore } from "../../store/ordersStore";
import { useCartStore } from "../../store/cartStore";
import { PRODUCTS } from "../../data/mock";
import { ORDER_STATUS_LABEL, isActiveOrder } from "../../lib/orderStatus";
import { formatSar } from "../../lib/pricing";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import NotFoundScreen from "../NotFoundScreen";

export default function OrderDetailScreen() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const order = useOrdersStore((s) => s.orders.find((o) => o.id === orderId));
  const addItem = useCartStore((s) => s.addItem);

  if (!order) return <NotFoundScreen />;

  const active = isActiveOrder(order.status);
  const hasRating = Boolean(order.rating);

  function handleReorder() {
    if (!order) return;
    let addedAny = false;
    for (const item of order.items) {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) continue;
      addItem({ product, quantity: item.quantity, note: item.note, variantSelections: item.variantSelections });
      addedAny = true;
    }
    if (addedAny) navigate("/cart");
  }

  return (
    <StackScreen header={<ScreenHeader title="تفاصيل الطلب" />}>
      <div className="flex flex-col gap-4 px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-h3 text-ink">{order.businessName}</p>
            <p className="text-caption text-ink-muted">
              {new Date(order.placedAt).toLocaleDateString("ar-SA", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <Badge tone={active ? "green" : "sage"}>{ORDER_STATUS_LABEL[order.status]}</Badge>
        </div>

        <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <img src={item.image} alt={item.name} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-body-sm truncate font-semibold text-ink">{item.name}</p>
                {item.variantSelections && (
                  <p className="text-caption truncate text-ink-muted">{Object.values(item.variantSelections).join(" · ")}</p>
                )}
                <p className="text-caption text-ink-muted">الكمية: {item.quantity}</p>
              </div>
              <span className="text-body-sm font-semibold text-ink">{formatSar(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4">
          <div className="flex items-start gap-3">
            <MapPin size={16} className="mt-0.5 text-deep-green" />
            <p className="text-body-sm text-ink">
              {order.addressSnapshot.label} · {order.addressSnapshot.city} · {order.addressSnapshot.district}
            </p>
          </div>
          <div className="flex items-center gap-3 border-t border-line pt-2.5">
            <CreditCard size={16} className="text-deep-green" />
            <p className="text-body-sm text-ink">{order.paymentMethodLabel}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
          <div className="text-body-sm flex items-center justify-between text-ink-muted">
            <span>المجموع الفرعي</span>
            <span>{formatSar(order.subtotal)}</span>
          </div>
          <div className="text-body-sm flex items-center justify-between text-ink-muted">
            <span>رسوم التوصيل</span>
            <span>{order.deliveryFee === 0 ? "مجاني" : formatSar(order.deliveryFee)}</span>
          </div>
          {order.discount > 0 && (
            <div className="text-body-sm flex items-center justify-between text-deep-green">
              <span>الخصم</span>
              <span>-{formatSar(order.discount)}</span>
            </div>
          )}
          <div className="text-body-sm flex items-center justify-between border-t border-line pt-2 font-bold text-ink">
            <span>الإجمالي</span>
            <span>{formatSar(order.total)}</span>
          </div>
        </div>

        {order.rating && (
          <div className="flex flex-col gap-1.5 rounded-2xl border border-line bg-light-sage/30 p-4">
            <p className="text-body-sm flex items-center gap-1.5 font-semibold text-ink">
              <Star size={15} fill="#c98a6b" strokeWidth={0} /> تقييمك للطلب
            </p>
            {order.rating.comment && <p className="text-caption text-ink-muted">{order.rating.comment}</p>}
          </div>
        )}

        {order.reportedProblem && (
          <div className="flex flex-col gap-1.5 rounded-2xl border border-terracotta/40 bg-terracotta-soft/20 p-4">
            <p className="text-body-sm flex items-center gap-1.5 font-semibold text-ink">
              <AlertCircle size={15} className="text-terracotta" /> تم الإبلاغ عن مشكلة
            </p>
            <p className="text-caption text-ink-muted">{order.reportedProblem.reason}</p>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          {active && (
            <Button variant="primary" size="lg" fullWidth icon={<Navigation size={16} />} onClick={() => navigate(`/orders/${order.id}/tracking`)}>
              تتبع الطلب
            </Button>
          )}
          {!active && !hasRating && (
            <Button variant="primary" size="lg" fullWidth icon={<Star size={16} />} onClick={() => navigate(`/orders/${order.id}/rate`)}>
              قيّمي الطلب
            </Button>
          )}
          <Button variant="outline" size="lg" fullWidth icon={<RotateCcw size={16} />} onClick={handleReorder}>
            إعادة الطلب
          </Button>
          {!order.reportedProblem && (
            <Button variant="ghost" size="md" fullWidth icon={<Flag size={15} />} onClick={() => navigate(`/orders/${order.id}/report`)}>
              الإبلاغ عن مشكلة
            </Button>
          )}
        </div>
      </div>
    </StackScreen>
  );
}
