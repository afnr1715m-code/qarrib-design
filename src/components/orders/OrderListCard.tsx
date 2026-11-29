import { Link } from "react-router-dom";
import { Store, ChevronLeft } from "lucide-react";
import type { Order } from "../../types/domain";
import { ORDER_STATUS_LABEL, isActiveOrder } from "../../lib/orderStatus";
import { formatSar } from "../../lib/pricing";
import Badge from "../ui/Badge";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "long" });
}

export default function OrderListCard({ order }: { order: Order }) {
  const active = isActiveOrder(order.status);
  const itemsSummary = order.items.map((i) => `${i.name} ×${i.quantity}`).join("، ");

  return (
    <Link
      to={`/orders/${order.id}`}
      className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4 transition-colors active:bg-warm-cream/60"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
          <Store size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-body-sm truncate font-semibold text-ink">{order.businessName}</p>
          <p className="text-caption text-ink-muted">{formatDate(order.placedAt)}</p>
        </div>
        <Badge tone={active ? "green" : "sage"}>{ORDER_STATUS_LABEL[order.status]}</Badge>
      </div>

      <p className="text-body-sm truncate text-ink-muted">{itemsSummary}</p>

      <div className="flex items-center justify-between border-t border-line pt-2.5">
        <span className="text-body-sm font-bold text-deep-green">{formatSar(order.total)}</span>
        <span className="text-caption flex items-center gap-0.5 font-semibold text-deep-green">
          {active ? "تتبع الطلب" : "تفاصيل الطلب"}
          <ChevronLeft size={13} />
        </span>
      </div>
    </Link>
  );
}
