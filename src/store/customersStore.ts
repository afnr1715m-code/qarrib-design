import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Customer } from "../types/domain";
import { makeId } from "../lib/id";

interface CustomersState {
  customers: Customer[];
  /** Mock login — finds a customer by phone, or creates one on the spot (no real auth in this prototype). Returns the customer id. */
  findOrCreateByPhone: (name: string, phone: string) => string;
  toggleFavoriteProject: (customerId: string, projectId: string) => void;
  toggleFavoriteProduct: (customerId: string, productId: string) => void;
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export const useCustomersStore = create<CustomersState>()(
  persist(
    (set, get) => ({
      customers: [],

      findOrCreateByPhone: (name, phone) => {
        const normalized = normalizePhone(phone);
        const existing = get().customers.find((c) => normalizePhone(c.phone) === normalized);
        if (existing) return existing.id;

        const id = makeId("customer");
        const customer: Customer = { id, name: name.trim(), phone, favoriteProjectIds: [], favoriteProductIds: [] };
        set({ customers: [...get().customers, customer] });
        return id;
      },

      toggleFavoriteProject: (customerId, projectId) =>
        set({
          customers: get().customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  favoriteProjectIds: c.favoriteProjectIds.includes(projectId)
                    ? c.favoriteProjectIds.filter((id) => id !== projectId)
                    : [...c.favoriteProjectIds, projectId],
                }
              : c
          ),
        }),

      toggleFavoriteProduct: (customerId, productId) =>
        set({
          customers: get().customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  favoriteProductIds: c.favoriteProductIds.includes(productId)
                    ? c.favoriteProductIds.filter((id) => id !== productId)
                    : [...c.favoriteProductIds, productId],
                }
              : c
          ),
        }),
    }),
    { name: "qarrib.customers" }
  )
);
