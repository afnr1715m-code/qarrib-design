import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOrdersStore } from "../../store/ordersStore";
import { useReviewsStore } from "../../store/reviewsStore";
import { useAuthStore } from "../../store/authStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import StarRatingInput from "../../components/ui/StarRatingInput";
import Button from "../../components/ui/Button";
import NotFoundScreen from "../NotFoundScreen";

export default function RateOrderScreen() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const order = useOrdersStore((s) => s.orders.find((o) => o.id === orderId));
  const setRating = useOrdersStore((s) => s.setRating);
  const addBusinessReview = useReviewsStore((s) => s.addBusinessReview);
  const addProductReview = useReviewsStore((s) => s.addProductReview);
  const authorName = useAuthStore((s) => s.name) || "عميل قَرِّب";

  const [businessRating, setBusinessRating] = useState(5);
  const [courierRating, setCourierRating] = useState(5);
  const [productRatings, setProductRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!order) return <NotFoundScreen />;

  function ratingFor(productId: string): number {
    return productRatings[productId] ?? 5;
  }

  function handleSubmit() {
    if (!order) return;
    setRating(order.id, {
      businessRating,
      courierRating: order.courier ? courierRating : undefined,
      productRatings,
      comment: comment || undefined,
    });
    addBusinessReview(order.businessId, {
      author: authorName,
      rating: businessRating,
      comment: comment || "تجربة طلب عبر قَرِّب.",
    });
    for (const item of order.items) {
      addProductReview(item.productId, {
        author: authorName,
        rating: ratingFor(item.productId),
        comment: comment || "منتج جيد.",
      });
    }
    setSubmitted(true);
    window.setTimeout(() => navigate(`/orders/${order.id}`, { replace: true }), 900);
  }

  if (submitted) {
    return (
      <StackScreen header={<ScreenHeader title="تقييم الطلب" />}>
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="text-h2 text-ink">شكرًا لتقييمك!</p>
          <p className="text-body-sm text-ink-muted">رأيك يساعدنا نحسّن تجربتك مع قَرِّب.</p>
        </div>
      </StackScreen>
    );
  }

  return (
    <StackScreen header={<ScreenHeader title="تقييم الطلب" />}>
      <div className="flex flex-col gap-5 px-5 py-4">
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm font-semibold text-ink">تقييم {order.businessName}</p>
          <StarRatingInput value={businessRating} onChange={setBusinessRating} size={28} />
        </div>

        {order.courier && (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-4">
            <p className="text-body-sm font-semibold text-ink">تقييم مندوب التوصيل</p>
            <StarRatingInput value={courierRating} onChange={setCourierRating} size={28} />
          </div>
        )}

        <div className="flex flex-col gap-3">
          <p className="text-body-sm font-semibold text-ink">تقييم المنتجات</p>
          {order.items.map((item) => (
            <div key={item.productId} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5">
              <img src={item.image} alt={item.name} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
              <p className="text-body-sm flex-1 truncate text-ink">{item.name}</p>
              <StarRatingInput
                value={ratingFor(item.productId)}
                onChange={(v) => setProductRatings((s) => ({ ...s, [item.productId]: v }))}
                size={18}
              />
            </div>
          ))}
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">تعليق (اختياري)</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="شاركينا تجربتك مع هذا الطلب..."
            className="text-body-sm mt-2 w-full resize-none rounded-2xl border border-line bg-white p-3 text-ink outline-none focus:border-primary-green"
          />
        </label>

        <Button variant="primary" size="lg" fullWidth onClick={handleSubmit}>
          إرسال التقييم
        </Button>
      </div>
    </StackScreen>
  );
}
