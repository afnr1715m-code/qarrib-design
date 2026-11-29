import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PaymentMethodOption } from "../types/domain";
import { makeId } from "../lib/id";
import { MOCK_PAYMENT_METHODS } from "../data/mockSeed";

interface PaymentMethodsState {
  methods: PaymentMethodOption[];
  addMethod: (method: Omit<PaymentMethodOption, "id">) => void;
  removeMethod: (id: string) => void;
  setDefault: (id: string) => void;
  getDefault: () => PaymentMethodOption | undefined;
}

export const usePaymentMethodsStore = create<PaymentMethodsState>()(
  persist(
    (set, get) => ({
      methods: MOCK_PAYMENT_METHODS,

      addMethod: (method) => {
        const id = makeId("pm");
        set({ methods: [...get().methods, { ...method, id }] });
      },

      removeMethod: (id) => set({ methods: get().methods.filter((m) => m.id !== id) }),

      setDefault: (id) =>
        set({ methods: get().methods.map((m) => ({ ...m, isDefault: m.id === id })) }),

      getDefault: () => get().methods.find((m) => m.isDefault) ?? get().methods[0],
    }),
    { name: "qarrib.paymentMethods" }
  )
);
