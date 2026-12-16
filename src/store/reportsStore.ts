import { create } from "zustand";
import type { Report, ReportReason, ReporterType, ReportStatus } from "../types/domain";
import { supabase } from "../lib/supabaseClient";

function reasonToDb(reason: ReportReason): string {
  return reason.replace(/-/g, "_");
}
function reasonFromDb(reason: string): ReportReason {
  return reason.replace(/_/g, "-") as ReportReason;
}
function statusToDb(status: ReportStatus): string {
  return status === "in-review" ? "in_review" : status;
}
function statusFromDb(status: string): ReportStatus {
  return status === "in_review" ? "in-review" : (status as ReportStatus);
}

interface ReportRow {
  id: string;
  project_id: string;
  reporter_type: ReporterType;
  reporter_name: string | null;
  reporter_phone: string | null;
  reason: string;
  details: string;
  status: string;
  created_at: string;
  project: { name: string } | null;
}

function mapRow(row: ReportRow): Report {
  return {
    id: row.id,
    projectId: row.project_id,
    projectName: row.project?.name ?? "",
    reporterType: row.reporter_type,
    reporterName: row.reporter_name ?? undefined,
    reporterPhone: row.reporter_phone ?? undefined,
    reason: reasonFromDb(row.reason),
    details: row.details,
    reportedAt: row.created_at.slice(0, 10),
    status: statusFromDb(row.status),
  };
}

const SELECT_COLUMNS =
  "id, project_id, reporter_type, reporter_name, reporter_phone, reason, details, status, created_at, project:projects(name)";

interface ReportsState {
  reports: Report[];
  loading: boolean;
  hasLoaded: boolean;
  error: boolean;
  fetchReports: () => Promise<void>;
  addReport: (input: Omit<Report, "id" | "reportedAt" | "status">) => Promise<void>;
  setReportStatus: (id: string, status: ReportStatus) => Promise<void>;
}

export const useReportsStore = create<ReportsState>()((set, get) => ({
  reports: [],
  loading: false,
  hasLoaded: false,
  error: false,

  // Reports are admin-only data (RLS restricts SELECT to admins, and there
  // is no SELECT grant for anon at all) — only call this from an
  // admin-authenticated context, never on app bootstrap.
  fetchReports: async () => {
    set({ loading: true });
    const { data, error } = await supabase
      .from("reports")
      .select(SELECT_COLUMNS)
      .order("created_at", { ascending: false });
    if (!error && data) set({ reports: (data as unknown as ReportRow[]).map(mapRow), hasLoaded: true, error: false });
    else set({ error: true });
    set({ loading: false });
  },

  addReport: async (input) => {
    const { error } = await supabase.from("reports").insert({
      project_id: input.projectId,
      reporter_type: input.reporterType,
      reporter_name: input.reporterName ?? null,
      reporter_phone: input.reporterPhone ?? null,
      reason: reasonToDb(input.reason),
      details: input.details,
    });
    if (error) throw error;
  },

  setReportStatus: async (id, status) => {
    const { error } = await supabase.from("reports").update({ status: statusToDb(status) }).eq("id", id);
    if (error) throw error;
    await get().fetchReports();
  },
}));
