import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "../types/domain";
import { cartLineId } from "../lib/id";
import { BUSINESSES } from "../data/mock";

function businessLogoFor(businessId: string): string {
  return BUSINESSES.find((b) => b.id === businessId)?.logoImage ?? "";
}

interface AddItemInput {
  product: Product;
  quantity?: number;
  note?: string;
  variantSelections?: Record<string, string>;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  addItem: (input: AddItemInput) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clear: () => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,

      addItem: ({ product, quantity = 1, note, variantSelections }) => {
        const lineId = cartLineId(product.id, variantSelections);
        const existing = get().items.find((i) => i.id === lineId);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === lineId ? { ...i, quantity: i.quantity + quantity, note: note ?? i.note } : i
            ),
          });
          return;
        }
        const newItem: CartItem = {
          id: lineId,
          productId: product.id,
          businessId: product.businessId,
          businessName: product.businessName,
          businessLogo: businessLogoFor(product.businessId),
          name: product.name,
          image: product.image,
          price: product.price,
          quantity,
          note,
          variantSelections,
          shipping: product.shipping,
          city: product.city,
          localEtaLabel: product.localEtaLabel,
        };
        set({ items: [...get().items, newItem] });
      },

      updateQuantity: (lineId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(lineId);
          return;
        }
        set({ items: get().items.map((i) => (i.id === lineId ? { ...i, quantity } : i)) });
      },

      removeItem: (lineId) => set({ items: get().items.filter((i) => i.id !== lineId) }),

      clear: () => set({ items: [], couponCode: null }),

      applyCoupon: (code) => set({ couponCode: code }),
      removeCoupon: () => set({ couponCode: null }),
    }),
    { name: "qarrib.cart" }
  )
);
