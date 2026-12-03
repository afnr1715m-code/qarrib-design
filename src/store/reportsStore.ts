import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Report } from "../types/domain";
import { makeId } from "../lib/id";
import { MOCK_REPORTS } from "../data/mockSeed";

interface ReportsState {
  reports: Report[];
  addReport: (input: Omit<Report, "id" | "reportedAt" | "resolved">) => void;
  resolveReport: (id: string) => void;
}

export const useReportsStore = create<ReportsState>()(
  persist(
    (set, get) => ({
      reports: MOCK_REPORTS,

      addReport: (input) =>
        set({
          reports: [
            { ...input, id: makeId("report"), reportedAt: new Date().toISOString().slice(0, 10), resolved: false },
            ...get().reports,
          ],
        }),

      resolveReport: (id) =>
        set({ reports: get().reports.map((r) => (r.id === id ? { ...r, resolved: true } : r)) }),
    }),
    { name: "qarrib.reports" }
  )
);
