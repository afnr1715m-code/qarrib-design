import type { Address, Order, PaymentMethodOption } from "../types/domain";
import { PRODUCTS, BUSINESSES } from "./mock";

export const MOCK_CITIES: string[] = [
  "الرياض",
  "جدة",
  "الدمام",
  "الخبر",
  "مكة المكرمة",
  "المدينة المنورة",
  "الطائف",
  "أبها",
];

export const MOCK_ADDRESSES: Address[] = [
  {
    id: "addr1",
    label: "المنزل",
    city: "الرياض",
    district: "حي النرجس",
    street: "شارع الأمير تركي بن عبدالعزيز",
    buildingNo: "٢٤١٨",
    lat: 24.7743,
    lng: 46.6389,
    isDefault: true,
  },
  {
    id: "addr2",
    label: "العمل",
    city: "الرياض",
    district: "حي العليا",
    street: "طريق الملك فهد",
    buildingNo: "٧٧٠٠",
    lat: 24.6948,
    lng: 46.6852,
  },
];

export const MOCK_PAYMENT_METHODS: PaymentMethodOption[] = [
  { id: "pm1", type: "mada", label: "مدى •••• 4421", isDefault: true },
  { id: "pm2", type: "cod", label: "الدفع عند الاستلام" },
];

export interface MockNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
}

export const MOCK_NOTIFICATIONS: MockNotification[] = [
  {
    id: "n1",
    title: "طلبك في الطريق",
    body: "المندوب سعيد بدأ توصيل طلبك من مطبخ ريم المنزلي.",
    date: "2026-11-27",
    read: false,
  },
  {
    id: "n2",
    title: "عرض جديد",
    body: "خصم ١٠٪ على كل طلباتك من زهرة الرياض اليوم فقط.",
    date: "2026-11-26",
    read: false,
  },
  {
    id: "n3",
    title: "تم تسليم طلبك",
    body: "نتمنى إنك استمتعت بطلبك من حلويات أم سلطان — قيّمي تجربتك.",
    date: "2026-11-20",
    read: true,
  },
];

function findProduct(id: string) {
  const p = PRODUCTS.find((p) => p.id === id);
  if (!p) throw new Error(`mockSeed: unknown product id ${id}`);
  return p;
}
function findBusiness(id: string) {
  const b = BUSINESSES.find((b) => b.id === id);
  if (!b) throw new Error(`mockSeed: unknown business id ${id}`);
  return b;
}

const p1 = findProduct("p1");
const p2 = findProduct("p2");
const p4 = findProduct("p4");
const p7 = findProduct("p7");
const b1 = findBusiness("b1");
const b5 = findBusiness("b5");
const b6 = findBusiness("b6");

export const MOCK_ORDERS: Order[] = [
  {
    id: "order_seed_1",
    orderGroupId: "group_seed_1",
    businessId: b1.id,
    businessName: b1.name,
    businessLogo: b1.logoImage,
    items: [
      { productId: p1.id, name: p1.name, image: p1.image, price: p1.price, quantity: 2 },
      { productId: p2.id, name: p2.name, image: p2.image, price: p2.price, quantity: 1 },
    ],
    status: "delivered",
    statusHistory: [
      { status: "placed", at: "2026-11-18T10:00:00" },
      { status: "accepted", at: "2026-11-18T10:05:00" },
      { status: "preparing", at: "2026-11-18T10:20:00" },
      { status: "ready", at: "2026-11-18T12:30:00" },
      { status: "delivering", at: "2026-11-18T12:45:00" },
      { status: "delivered", at: "2026-11-18T13:20:00" },
    ],
    shippingMode: "local",
    deliveryTiming: "now",
    addressSnapshot: MOCK_ADDRESSES[0],
    paymentMethodLabel: "مدى •••• 4421",
    subtotal: p1.price * 2 + p2.price,
    deliveryFee: 0,
    discount: 0,
    total: p1.price * 2 + p2.price,
    placedAt: "2026-11-18T10:00:00",
    rating: {
      productRatings: { [p1.id]: 5, [p2.id]: 5 },
      businessRating: 5,
      courierRating: 5,
      comment: "تجربة ممتازة ووصل كل شي طازج.",
    },
  },
  {
    id: "order_seed_2",
    orderGroupId: "group_seed_2",
    businessId: b5.id,
    businessName: b5.name,
    businessLogo: b5.logoImage,
    items: [{ productId: p7.id, name: p7.name, image: p7.image, price: p7.price, quantity: 1 }],
    status: "delivered",
    statusHistory: [
      { status: "placed", at: "2026-11-10T16:00:00" },
      { status: "accepted", at: "2026-11-10T16:02:00" },
      { status: "preparing", at: "2026-11-10T16:10:00" },
      { status: "ready", at: "2026-11-10T16:30:00" },
      { status: "delivering", at: "2026-11-10T16:35:00" },
      { status: "delivered", at: "2026-11-10T17:00:00" },
    ],
    shippingMode: "local",
    deliveryTiming: "now",
    addressSnapshot: MOCK_ADDRESSES[0],
    paymentMethodLabel: "الدفع عند الاستلام",
    subtotal: p7.price,
    deliveryFee: 0,
    discount: 12,
    total: p7.price - 12,
    placedAt: "2026-11-10T16:00:00",
    rating: { productRatings: { [p7.id]: 5 }, businessRating: 5, comment: "باقة جميلة جدًا ووصلت بسرعة." },
  },
  {
    id: "order_seed_3",
    orderGroupId: "group_seed_3",
    businessId: b6.id,
    businessName: b6.name,
    businessLogo: b6.logoImage,
    items: [{ productId: p4.id, name: p4.name, image: p4.image, price: p4.price, quantity: 1 }],
    status: "delivering",
    statusHistory: [
      { status: "placed", at: "2026-11-28T11:00:00" },
      { status: "accepted", at: "2026-11-28T11:04:00" },
      { status: "preparing", at: "2026-11-28T11:15:00" },
      { status: "ready", at: "2026-11-28T13:45:00" },
      { status: "delivering", at: "2026-11-28T14:00:00" },
    ],
    shippingMode: "local",
    deliveryTiming: "now",
    addressSnapshot: MOCK_ADDRESSES[0],
    paymentMethodLabel: "مدى •••• 4421",
    subtotal: p4.price,
    deliveryFee: 15,
    discount: 0,
    total: p4.price + 15,
    courier: { name: "سعيد الدوسري", phone: "+966 50 123 4567", etaLabel: "خلال ١٥ دقيقة" },
    placedAt: "2026-11-28T11:00:00",
  },
];
