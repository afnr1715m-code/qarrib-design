import { Link } from "react-router-dom";
import { Trash2, Truck, MapPin } from "lucide-react";
import type { CartGroup } from "../../lib/cart";
import QuantityStepper from "../ui/QuantityStepper";
import { useCartStore } from "../../store/cartStore";
import { formatSar } from "../../lib/pricing";

export default function CartGroupCard({ group }: { group: CartGroup }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <Link to={`/store/${group.businessId}`} className="flex items-center gap-2.5">
        <img src={group.businessLogo} alt="" className="h-9 w-9 rounded-xl object-cover" />
        <span className="text-body-sm font-semibold text-ink">{group.businessName}</span>
        <span className="text-caption ms-auto flex items-center gap-1 text-ink-muted">
          {group.shippingMode === "nationwide" ? <Truck size={12} /> : <MapPin size={12} />}
          {group.shippingMode === "nationwide" ? "شحن لكل المملكة" : "توصيل محلي"}
        </span>
      </Link>

      <div className="mt-3 flex flex-col gap-3">
        {group.items.map((item) => (
          <div key={item.id} className="flex gap-3">
            <img src={item.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
            <div className="flex flex-1 flex-col">
              <p className="text-body-sm font-semibold text-ink">{item.name}</p>
              {item.variantSelections && Object.keys(item.variantSelections).length > 0 && (
                <p className="text-caption text-ink-muted">
                  {Object.values(item.variantSelections).join(" · ")}
                </p>
              )}
              {item.note && <p className="text-caption text-ink-muted">ملاحظة: {item.note}</p>}
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-body-sm font-bold text-deep-green">{formatSar(item.price * item.quantity)}</span>
                <div className="flex items-center gap-2">
                  <QuantityStepper quantity={item.quantity} onChange={(q) => updateQuantity(item.id, q)} max={20} />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="حذف المنتج"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-terracotta hover:bg-terracotta-soft/30"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-body-sm">
        <span className="text-ink-muted">رسوم التوصيل</span>
        <span className="font-semibold text-ink">{group.deliveryFee === 0 ? "مجاني" : formatSar(group.deliveryFee)}</span>
      </div>
      <div className="mt-1 flex items-center justify-between text-body-sm">
        <span className="text-ink-muted">مجموع المتجر</span>
        <span className="font-bold text-ink">{formatSar(group.subtotal + group.deliveryFee)}</span>
      </div>
    </div>
  );
}
