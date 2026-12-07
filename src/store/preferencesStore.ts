import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PreferencesState {
  selectedCity: string | null;
  /** Whether we've already tried (or offered) auto-detecting the user's city — prevents repeated permission prompts across visits. */
  cityAutoDetectAttempted: boolean;
  setSelectedCity: (city: string | null) => void;
  markCityAutoDetectAttempted: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      selectedCity: null,
      cityAutoDetectAttempted: false,
      setSelectedCity: (city) => set({ selectedCity: city }),
      markCityAutoDetectAttempted: () => set({ cityAutoDetectAttempted: true }),
    }),
    { name: "qarrib.preferences" }
  )
);
