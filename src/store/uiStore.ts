import { create } from "zustand";

interface UiState {
  quickViewProductId: string | null;
  openQuickView: (productId: string) => void;
  closeQuickView: () => void;
}

/** Ephemeral UI state only — intentionally not persisted. */
export const useUiStore = create<UiState>((set) => ({
  quickViewProductId: null,
  openQuickView: (productId) => set({ quickViewProductId: productId }),
  closeQuickView: () => set({ quickViewProductId: null }),
}));
