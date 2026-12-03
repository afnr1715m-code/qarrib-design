import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Banner } from "../types/domain";
import { makeId } from "../lib/id";
import { MOCK_BANNERS } from "../data/mockSeed";

interface BannersState {
  banners: Banner[];
  addBanner: (input: Omit<Banner, "id">) => void;
  updateBanner: (id: string, patch: Partial<Omit<Banner, "id">>) => void;
  removeBanner: (id: string) => void;
}

export const useBannersStore = create<BannersState>()(
  persist(
    (set, get) => ({
      banners: MOCK_BANNERS,

      addBanner: (input) => set({ banners: [...get().banners, { ...input, id: makeId("banner") }] }),

      updateBanner: (id, patch) =>
        set({ banners: get().banners.map((b) => (b.id === id ? { ...b, ...patch } : b)) }),

      removeBanner: (id) => set({ banners: get().banners.filter((b) => b.id !== id) }),
    }),
    { name: "qarrib.banners" }
  )
);
