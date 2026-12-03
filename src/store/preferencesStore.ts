import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PreferencesState {
  selectedCity: string | null;
  setSelectedCity: (city: string | null) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      selectedCity: null,
      setSelectedCity: (city) => set({ selectedCity: city }),
    }),
    { name: "qarrib.preferences" }
  )
);
