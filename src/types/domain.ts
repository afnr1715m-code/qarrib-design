export type CategoryId =
  | "home-food"
  | "sweets"
  | "fashion"
  | "accessories"
  | "perfume"
  | "flowers"
  | "handmade"
  | "favors"
  | "other";

export interface Category {
  id: CategoryId;
  label: string;
  image: string;
}

export type ShippingMode = "local" | "nationwide" | "both";

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Business {
  id: string;
  name: string;
  city: string;
  category: CategoryId;
  coverImage: string;
  logoImage: string;
  description: string;
  rating: number;
  ratingCount: number;
  isNew?: boolean;
  shipping: ShippingMode;
  isOpenNow: boolean;
  prepTimeLabel: string;
  reviews: Review[];
}

export interface ProductVariantGroup {
  label: string;
  options: string[];
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  businessName: string;
  businessId: string;
  category: CategoryId;
  price: number;
  compareAtPrice?: number;
  /** = images[0] — kept so existing single-image consumers keep working. */
  image: string;
  images: string[];
  description: string;
  specs?: ProductSpec[];
  variants?: ProductVariantGroup[];
  city: string;
  shipping: ShippingMode;
  rating: number;
  ratingCount: number;
  /** Drives the "الأكثر طلبًا" / most-ordered sort — mock popularity signal. */
  orderCount: number;
  reviews: Review[];
  /** Local orders only — mock ETA copy, e.g. "التوصيل خلال ٢-٣ ساعات". */
  localEtaLabel?: string;
  prepTimeLabel?: string;
  /** Requires the seller to confirm details before fulfillment — quick-add
   * opens the product sheet instead of adding straight to cart. */
  customizable?: boolean;
  allowScheduledDelivery?: boolean;
}

export interface PromoSlide {
  id: string;
  image: string;
  eyebrow: string;
  title: string;
}

// ---------------------------------------------------------------------------
// Address / payment
// ---------------------------------------------------------------------------

export interface Address {
  id: string;
  label: string;
  city: string;
  district: string;
  street: string;
  buildingNo?: string;
  additionalDirections?: string;
  /** Mock pin coordinates — cosmetic only, no real geocoding. */
  lat: number;
  lng: number;
  isDefault?: boolean;
}

export type PaymentMethodType = "mada" | "apple-pay" | "card" | "cod";

export interface PaymentMethodOption {
  id: string;
  type: PaymentMethodType;
  label: string;
  isDefault?: boolean;
}

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export interface CartItem {
  /** Line id: productId + serialized variant selections, so the same product
   * with different variants/notes gets its own line. */
  id: string;
  productId: string;
  businessId: string;
  businessName: string;
  businessLogo: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  note?: string;
  variantSelections?: Record<string, string>;
  shipping: ShippingMode;
  city: string;
  localEtaLabel?: string;
}

// ---------------------------------------------------------------------------
// Orders (6-stage status, exact Arabic labels in lib/orderStatus.ts)
// ---------------------------------------------------------------------------

export type OrderStatus =
  | "placed"
  | "accepted"
  | "preparing"
  | "ready"
  | "delivering"
  | "delivered";

export interface Courier {
  name: string;
  phone: string;
  photo?: string;
  etaLabel?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  note?: string;
  variantSelections?: Record<string, string>;
}

export interface OrderRating {
  productRatings?: Record<string, number>;
  businessRating?: number;
  courierRating?: number;
  comment?: string;
}

export interface ReportedProblem {
  reason: string;
  details: string;
  reportedAt: string;
}

export interface Order {
  id: string;
  /** Ties sibling orders placed from one checkout (one per business) together. */
  orderGroupId: string;
  businessId: string;
  businessName: string;
  businessLogo: string;
  items: OrderItem[];
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  shippingMode: "local" | "nationwide";
  deliveryTiming: "now" | { scheduledFor: string };
  addressSnapshot: Address;
  paymentMethodLabel: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  /** Set once status reaches "delivering" — local orders only. */
  courier?: Courier;
  placedAt: string;
  rating?: OrderRating;
  reportedProblem?: ReportedProblem;
}
