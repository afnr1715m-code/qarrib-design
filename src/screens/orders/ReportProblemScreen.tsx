import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOrdersStore } from "../../store/ordersStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import PillTabs from "../../components/ui/PillTabs";
import Button from "../../components/ui/Button";
import NotFoundScreen from "../NotFoundScreen";

const REASONS = [
  { value: "missing", label: "منتج ناقص" },
  { value: "damaged", label: "منتج تالف" },
  { value: "late", label: "تأخر التوصيل" },
  { value: "payment", label: "مشكلة في الدفع" },
  { value: "other", label: "أخرى" },
] as const;

type ReasonValue = (typeof REASONS)[number]["value"];

export default function ReportProblemScreen() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const order = useOrdersStore((s) => s.orders.find((o) => o.id === orderId));
  const setReportedProblem = useOrdersStore((s) => s.setReportedProblem);

  const [reason, setReason] = useState<ReasonValue>("missing");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!order) return <NotFoundScreen />;

  function handleSubmit() {
    if (!order) return;
    setReportedProblem(order.id, {
      reason: REASONS.find((r) => r.value === reason)!.label,
      details,
      reportedAt: new Date().toISOString(),
    });
    setSubmitted(true);
    window.setTimeout(() => navigate(`/orders/${order.id}`, { replace: true }), 900);
  }

  if (submitted) {
    return (
      <StackScreen header={<ScreenHeader title="الإبلاغ عن مشكلة" />}>
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="text-h2 text-ink">تم استلام بلاغك</p>
          <p className="text-body-sm text-ink-muted">سيتواصل معك فريق الدعم قريبًا.</p>
        </div>
      </StackScreen>
    );
  }

  return (
    <StackScreen header={<ScreenHeader title="الإبلاغ عن مشكلة" />}>
      <div className="flex flex-col gap-4 px-5 py-4">
        <p className="text-body-sm font-semibold text-ink">ما هي المشكلة؟</p>
        <PillTabs options={REASONS.map((r) => ({ value: r.value, label: r.label }))} value={reason} onChange={setReason} />

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">تفاصيل المشكلة</span>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={5}
            placeholder="وضّحي لنا أكثر عن المشكلة اللي واجهتها..."
            className="text-body-sm mt-2 w-full resize-none rounded-2xl border border-line bg-white p-3 text-ink outline-none focus:border-primary-green"
          />
        </label>

        <Button variant="primary" size="lg" fullWidth disabled={!details.trim()} onClick={handleSubmit}>
          إرسال البلاغ
        </Button>
      </div>
    </StackScreen>
  );
}
