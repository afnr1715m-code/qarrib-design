import { create } from "zustand";
import { persist } from "zustand/middleware";

export const DEMO_OTP_CODE = "1234";

interface AuthState {
  isLoggedIn: boolean;
  phone: string | null;
  name: string;
  pendingPhone: string | null;
  requestOtp: (phone: string) => void;
  verifyOtp: (code: string) => boolean;
  logout: () => void;
  updateName: (name: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      phone: null,
      name: "",
      pendingPhone: null,

      requestOtp: (phone) => set({ pendingPhone: phone }),

      verifyOtp: (code) => {
        if (code !== DEMO_OTP_CODE) return false;
        set({ isLoggedIn: true, phone: get().pendingPhone, pendingPhone: null });
        return true;
      },

      logout: () => set({ isLoggedIn: false, phone: null, pendingPhone: null }),

      updateName: (name) => set({ name }),
    }),
    { name: "qarrib.auth" }
  )
);
