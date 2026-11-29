import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import HorizontalLogo from "../../components/HorizontalLogo";
import PillTabs from "../../components/ui/PillTabs";
import OrderListCard from "../../components/orders/OrderListCard";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import { useOrdersStore } from "../../store/ordersStore";
import { isActiveOrder } from "../../lib/orderStatus";

type Tab = "active" | "past";

export default function OrdersScreen() {
  const navigate = useNavigate();
  const orders = useOrdersStore((s) => s.orders);
  const [tab, setTab] = useState<Tab>("active");

  const { active, past } = useMemo(() => {
    const sorted = [...orders].sort((a, b) => b.placedAt.localeCompare(a.placedAt));
    return {
      active: sorted.filter((o) => isActiveOrder(o.status)),
      past: sorted.filter((o) => !isActiveOrder(o.status)),
    };
  }, [orders]);

  const list = tab === "active" ? active : past;

  return (
    <div className="flex min-h-full flex-col gap-4 pb-6 pt-4">
      <div className="px-5">
        <HorizontalLogo />
        <h1 className="text-h1 mt-3 text-ink">طلباتي</h1>
      </div>

      <div className="px-5">
        <PillTabs
          options={[
            { value: "active", label: `النشطة (${active.length})` },
            { value: "past", label: `السابقة (${past.length})` },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      {list.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10">
          <EmptyState
            icon={<ClipboardList size={26} />}
            title={tab === "active" ? "لا توجد طلبات نشطة" : "لا توجد طلبات سابقة"}
            body="ابدئي التسوق واستمتعي بأول طلب من قَرِّب."
          />
          <Button variant="primary" onClick={() => navigate("/explore")}>
            تصفّحي المنتجات
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 px-5">
          {list.map((order) => (
            <OrderListCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
