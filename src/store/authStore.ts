import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "visitor" | "seller" | "admin";

interface AuthState {
  role: Role;
  /** The mock seller's own project id, once logged in as a seller. */
  currentProjectId: string | null;
  loginAsSeller: (projectId: string) => void;
  loginAsAdmin: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: "visitor",
      currentProjectId: null,

      loginAsSeller: (projectId) => set({ role: "seller", currentProjectId: projectId }),
      loginAsAdmin: () => set({ role: "admin", currentProjectId: null }),
      logout: () => set({ role: "visitor", currentProjectId: null }),
    }),
    { name: "qarrib.auth" }
  )
);
