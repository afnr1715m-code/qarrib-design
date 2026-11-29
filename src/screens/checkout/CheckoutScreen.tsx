import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import AddressStep from "../../components/checkout/AddressStep";
import TimingStep, { type DeliveryTimingChoice } from "../../components/checkout/TimingStep";
import PaymentStep from "../../components/checkout/PaymentStep";
import ReviewStep from "../../components/checkout/ReviewStep";
import { useCartStore } from "../../store/cartStore";
import { useAddressStore } from "../../store/addressStore";
import { usePaymentMethodsStore } from "../../store/paymentMethodsStore";
import { useOrdersStore } from "../../store/ordersStore";
import { cartTotals } from "../../lib/cart";
import { PRODUCTS } from "../../data/mock";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";

type Step = "address" | "timing" | "payment" | "review";
const STEP_TITLE: Record<Step, string> = {
  address: "عنوان التوصيل",
  timing: "موعد التوصيل",
  payment: "طريقة الدفع",
  review: "مراجعة الطلب",
};

export default function CheckoutScreen() {
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clear);
  const addresses = useAddressStore((s) => s.addresses);
  const defaultAddress = useAddressStore((s) => s.getDefault());
  const paymentMethods = usePaymentMethodsStore((s) => s.methods);
  const defaultPayment = usePaymentMethodsStore((s) => s.getDefault());
  const placeOrderFromCart = useOrdersStore((s) => s.placeOrderFromCart);

  const [step, setStep] = useState<Step>("address");
  const [addressId, setAddressId] = useState<string | null>(defaultAddress?.id ?? null);
  const [timing, setTiming] = useState<DeliveryTimingChoice>("now");
  const [paymentId, setPaymentId] = useState<string | null>(defaultPayment?.id ?? null);
  const [submitting, setSubmitting] = useState(false);

  const { groups, subtotal, deliveryFees, discount, total } = useMemo(
    () => cartTotals(items, couponCode),
    [items, couponCode]
  );

  const allowScheduled = useMemo(
    () =>
      items.some((item) => PRODUCTS.find((p) => p.id === item.productId)?.allowScheduledDelivery) &&
      groups.every((g) => g.shippingMode === "local"),
    [items, groups]
  );

  if (items.length === 0) {
    return (
      <StackScreen header={<ScreenHeader title="إتمام الطلب" />}>
        <div className="flex h-full flex-col items-center justify-center gap-4 px-6">
          <EmptyState
            icon={<ShoppingBag size={26} />}
            title="سلتك فارغة"
            body="أضيفي منتجات للسلة قبل إتمام الطلب."
          />
          <Button variant="primary" onClick={() => navigate("/explore")}>
            تصفّحي المنتجات
          </Button>
        </div>
      </StackScreen>
    );
  }

  const selectedAddress = addresses.find((a) => a.id === addressId);
  const selectedPayment = paymentMethods.find((m) => m.id === paymentId);

  function handleBack() {
    if (step === "address") {
      navigate(-1);
      return;
    }
    const order: Step[] = ["address", "timing", "payment", "review"];
    setStep(order[order.indexOf(step) - 1]);
  }

  function handleConfirm() {
    if (!selectedAddress || !selectedPayment || submitting) return;
    setSubmitting(true);
    const groupId = placeOrderFromCart({
      groups,
      address: selectedAddress,
      paymentMethodLabel: selectedPayment.label,
      deliveryTiming: timing,
      discount,
    });
    clearCart();
    navigate(`/checkout/success/${groupId}`, { replace: true });
  }

  return (
    <StackScreen header={<ScreenHeader title={STEP_TITLE[step]} onBack={handleBack} />}>
      {step === "address" && (
        <AddressStep selectedId={addressId} onSelect={setAddressId} onNext={() => setStep("timing")} />
      )}
      {step === "timing" && (
        <TimingStep
          allowScheduled={allowScheduled}
          value={timing}
          onChange={setTiming}
          onNext={() => setStep("payment")}
        />
      )}
      {step === "payment" && (
        <PaymentStep selectedId={paymentId} onSelect={setPaymentId} onNext={() => setStep("review")} />
      )}
      {step === "review" && selectedAddress && selectedPayment && (
        <ReviewStep
          groups={groups}
          address={selectedAddress}
          paymentLabel={selectedPayment.label}
          timing={timing}
          subtotal={subtotal}
          deliveryFees={deliveryFees}
          discount={discount}
          total={total}
          onConfirm={handleConfirm}
          submitting={submitting}
        />
      )}
    </StackScreen>
  );
}
