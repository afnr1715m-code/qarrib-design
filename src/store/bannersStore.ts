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
    {
      // Bumped from "qarrib.banners": zustand's persist rehydrates from
      // whatever is already in localStorage and never merges in new code
      // defaults, so every banner added here in code was invisible to
      // anyone who had visited before — a new key makes this round of
      // banners (and any future one) actually reach existing visitors.
      name: "qarrib.banners.v2",
    }
  )
);
