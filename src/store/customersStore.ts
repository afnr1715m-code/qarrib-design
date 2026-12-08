import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Customer, ContactHistoryEntry } from "../types/domain";
import { makeId } from "../lib/id";

const MAX_CONTACT_HISTORY = 50;

interface CustomersState {
  customers: Customer[];
  /** Mock login — finds a customer by phone, or creates one on the spot (no real auth in this prototype). Returns the customer id. */
  findOrCreateByPhone: (name: string, phone: string) => string;
  toggleFavoriteProject: (customerId: string, projectId: string) => void;
  toggleFavoriteProduct: (customerId: string, productId: string) => void;
  logContact: (customerId: string, type: ContactHistoryEntry["type"], id: string) => void;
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
        const customer: Customer = {
          id,
          name: name.trim(),
          phone,
          favoriteProjectIds: [],
          favoriteProductIds: [],
          contactHistory: [],
        };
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

      logContact: (customerId, type, id) =>
        set({
          customers: get().customers.map((c) => {
            if (c.id !== customerId) return c;
            const rest = (c.contactHistory ?? []).filter((entry) => !(entry.type === type && entry.id === id));
            const entry: ContactHistoryEntry = { type, id, contactedAt: new Date().toISOString() };
            return { ...c, contactHistory: [entry, ...rest].slice(0, MAX_CONTACT_HISTORY) };
          }),
        }),
    }),
    { name: "qarrib.customers" }
  )
);
