import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "visitor" | "customer" | "seller" | "admin";

interface AuthState {
  role: Role;
  /** The mock seller's own project id, once logged in as a seller. */
  currentProjectId: string | null;
  /** The logged-in customer's id, once logged in as a customer (optional account, used only for favorites). */
  currentCustomerId: string | null;
  loginAsSeller: (projectId: string) => void;
  loginAsAdmin: () => void;
  loginAsCustomer: (customerId: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: "visitor",
      currentProjectId: null,
      currentCustomerId: null,

      loginAsSeller: (projectId) => set({ role: "seller", currentProjectId: projectId, currentCustomerId: null }),
      loginAsAdmin: () => set({ role: "admin", currentProjectId: null, currentCustomerId: null }),
      loginAsCustomer: (customerId) => set({ role: "customer", currentProjectId: null, currentCustomerId: customerId }),
      logout: () => set({ role: "visitor", currentProjectId: null, currentCustomerId: null }),
    }),
    { name: "qarrib.auth" }
  )
);
