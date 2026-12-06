import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Report, ReportStatus } from "../types/domain";
import { makeId } from "../lib/id";
import { MOCK_REPORTS } from "../data/mockSeed";

interface ReportsState {
  reports: Report[];
  addReport: (input: Omit<Report, "id" | "reportedAt" | "status">) => void;
  setReportStatus: (id: string, status: ReportStatus) => void;
}

export const useReportsStore = create<ReportsState>()(
  persist(
    (set, get) => ({
      reports: MOCK_REPORTS,

      addReport: (input) =>
        set({
          reports: [
            { ...input, id: makeId("report"), reportedAt: new Date().toISOString().slice(0, 10), status: "new" },
            ...get().reports,
          ],
        }),

      setReportStatus: (id, status) =>
        set({ reports: get().reports.map((r) => (r.id === id ? { ...r, status } : r)) }),
    }),
    { name: "qarrib.reports" }
  )
);
