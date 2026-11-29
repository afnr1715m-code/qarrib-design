import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, Tag, Info, Check } from "lucide-react";
import HorizontalLogo from "../../components/HorizontalLogo";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import CartGroupCard from "../../components/cart/CartGroupCard";
import { useCartStore } from "../../store/cartStore";
import { cartTotals } from "../../lib/cart";
import { couponDiscountRate, formatSar } from "../../lib/pricing";

export default function CartScreen() {
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState(false);

  const { groups, subtotal, deliveryFees, discount, total, itemCount } = useMemo(
    () => cartTotals(items, couponCode),
    [items, couponCode]
  );

  function handleApplyCoupon() {
    const code = couponInput.trim();
    if (couponDiscountRate(code) === 0) {
      setCouponError(true);
      return;
    }
    applyCoupon(code);
    setCouponError(false);
  }

  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col gap-6 pt-4">
        <div className="px-5">
          <HorizontalLogo />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6">
          <EmptyState icon={<ShoppingBag size={26} />} title="سلتك فارغة" body="ابدئي التسوق وأضيفي أول منتج." />
          <Button variant="primary" onClick={() => navigate("/explore")}>
            تصفّحي المنتجات
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-5 pb-6 pt-4">
      <div className="px-5">
        <HorizontalLogo />
        <h1 className="text-h1 mt-3 text-ink">سلتي ({itemCount})</h1>
      </div>

      {groups.length > 1 && (
        <div className="mx-5 flex items-start gap-2 rounded-2xl bg-light-sage/40 p-3.5">
          <Info size={18} className="mt-0.5 shrink-0 text-deep-green" strokeWidth={1.75} />
          <p className="text-body-sm text-ink">
            طلبك من {groups.length} متاجر مختلفة، وبالتالي بيوصلك كل جزء في وقت منفصل حسب تجهيز كل متجر.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 px-5">
        {groups.map((group) => (
          <CartGroupCard key={group.businessId} group={group} />
        ))}
      </div>

      <div className="mx-5 rounded-2xl border border-line bg-white p-4">
        <p className="text-body-sm mb-2 flex items-center gap-1.5 font-semibold text-ink">
          <Tag size={15} /> كود الخصم
        </p>
        {couponCode ? (
          <div className="flex items-center justify-between rounded-xl bg-light-sage/50 px-3.5 py-2.5">
            <span className="text-body-sm flex items-center gap-1.5 font-semibold text-deep-green">
              <Check size={15} /> {couponCode} مُفعّل
            </span>
            <button type="button" onClick={removeCoupon} className="text-caption text-terracotta">
              إزالة
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value);
                setCouponError(false);
              }}
              placeholder="مثال: قرب10"
              className="text-body-sm flex-1 rounded-xl border border-line bg-warm-cream/60 px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
            />
            <Button variant="outline" onClick={handleApplyCoupon}>
              تطبيق
            </Button>
          </div>
        )}
        {couponError && <p className="text-caption mt-1.5 text-terracotta">الكود غير صالح.</p>}
      </div>

      <div className="mx-5 flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
        <div className="flex items-center justify-between text-body-sm">
          <span className="text-ink-muted">المجموع الفرعي</span>
          <span className="text-ink">{formatSar(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-body-sm">
          <span className="text-ink-muted">رسوم التوصيل</span>
          <span className="text-ink">{deliveryFees === 0 ? "مجاني" : formatSar(deliveryFees)}</span>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-deep-green">الخصم</span>
            <span className="text-deep-green">- {formatSar(discount)}</span>
          </div>
        )}
        <div className="mt-1 flex items-center justify-between border-t border-line pt-2 text-body-lg">
          <span className="font-bold text-ink">الإجمالي</span>
          <span className="font-extrabold text-deep-green">{formatSar(total)}</span>
        </div>
      </div>

      <div className="px-5">
        <Button variant="primary" size="lg" fullWidth onClick={() => navigate("/checkout")}>
          إتمام الطلب
        </Button>
      </div>
    </div>
  );
}
