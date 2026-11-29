import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_HISTORY = 10;

interface SearchHistoryState {
  recent: string[];
  addTerm: (term: string) => void;
  removeTerm: (term: string) => void;
  clear: () => void;
}

export const useSearchHistoryStore = create<SearchHistoryState>()(
  persist(
    (set, get) => ({
      recent: [],
      addTerm: (term) => {
        const trimmed = term.trim();
        if (!trimmed) return;
        const withoutDupe = get().recent.filter((t) => t !== trimmed);
        set({ recent: [trimmed, ...withoutDupe].slice(0, MAX_HISTORY) });
      },
      removeTerm: (term) => set({ recent: get().recent.filter((t) => t !== term) }),
      clear: () => set({ recent: [] }),
    }),
    { name: "qarrib.searchHistory" }
  )
);
