import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_CITIES } from "../data/mockSeed";

interface CitiesState {
  cities: string[];
  addCity: (name: string) => void;
  removeCity: (name: string) => void;
}

export const useCitiesStore = create<CitiesState>()(
  persist(
    (set, get) => ({
      cities: MOCK_CITIES,

      addCity: (name) => {
        const trimmed = name.trim();
        if (!trimmed || get().cities.includes(trimmed)) return;
        set({ cities: [...get().cities, trimmed] });
      },

      removeCity: (name) => set({ cities: get().cities.filter((c) => c !== name) }),
    }),
    { name: "qarrib.cities" }
  )
);
