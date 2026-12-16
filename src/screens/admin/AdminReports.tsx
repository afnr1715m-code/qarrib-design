import { useEffect } from "react";
import { Flag, Check, Store, User, MessageCircle } from "lucide-react";
import { useReportsStore } from "../../store/reportsStore";
import { buildWhatsAppLink, reportFollowUpMessage } from "../../lib/whatsapp";
import { arDate } from "../../lib/numerals";
import type { ReportStatus } from "../../types/domain";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Skeleton from "../../components/ui/Skeleton";

const REASON_LABEL: Record<string, string> = {
  "inappropriate-content": "محتوى غير لائق",
  "fraud-suspicion": "اشتباه احتيال",
  "fake-project": "مشروع وهمي",
  other: "أخرى",
};

const STATUS_LABEL: Record<ReportStatus, string> = {
  new: "جديد",
  "in-review": "قيد المراجعة",
  resolved: "تمت المعالجة",
};

const STATUS_TONE: Record<ReportStatus, "terracotta" | "dark" | "sage"> = {
  new: "terracotta",
  "in-review": "dark",
  resolved: "sage",
};

const NEXT_STATUS: Record<Exclude<ReportStatus, "resolved">, { status: ReportStatus; label: string }> = {
  new: { status: "in-review", label: "ابدأ المراجعة" },
  "in-review": { status: "resolved", label: "تمت المعالجة" },
};

export default function AdminReports() {
  const reports = useReportsStore((s) => s.reports);
  const setReportStatus = useReportsStore((s) => s.setReportStatus);
  const fetchReports = useReportsStore((s) => s.fetchReports);
  const hasLoaded = useReportsStore((s) => s.hasLoaded);
  const loadError = useReportsStore((s) => s.error);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-h1 text-ink">البلاغات</h1>

      {loadError && !hasLoaded ? (
        <ErrorState onRetry={fetchReports} title="تعذّر تحميل البلاغات" />
      ) : !hasLoaded ? (
        <div className="flex flex-col gap-2.5" aria-busy="true">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState icon={<Flag size={26} />} title="لا توجد بلاغات" />
      ) : (
        <div className="flex flex-col gap-2.5">
          {reports.map((r) => {
            const next = r.status === "resolved" ? null : NEXT_STATUS[r.status];
            return (
              <div key={r.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-body-sm font-semibold text-ink">{r.projectName}</p>
                  <div className="flex items-center gap-1.5">
                    <Badge tone="sage" icon={r.reporterType === "seller" ? <Store size={11} /> : <User size={11} />}>
                      {r.reporterType === "seller" ? "من المتجر" : "من زائر"}
                    </Badge>
                    <Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                  </div>
                </div>
                <p className="text-caption font-semibold text-ink-muted">{REASON_LABEL[r.reason]}</p>
                <p className="text-body-sm text-ink-muted">{r.details}</p>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-warm-cream px-3 py-2">
                  {r.reporterName || r.reporterPhone ? (
                    <div className="text-caption text-ink">
                      <span className="font-semibold">{r.reporterName || "بدون اسم"}</span>
                      {r.reporterPhone && <span className="text-ink-muted"> · {r.reporterPhone}</span>}
                    </div>
                  ) : (
                    <p className="text-caption text-ink-muted">لم يشارك بيانات تواصل</p>
                  )}
                  {r.reporterPhone && (
                    <a
                      href={buildWhatsAppLink(r.reporterPhone, reportFollowUpMessage(r.projectName))}
                      target="_blank"
                      rel="noreferrer"
                      className="text-caption flex shrink-0 items-center gap-1 font-semibold text-deep-green"
                    >
                      <MessageCircle size={13} /> تواصل عبر واتساب
                    </a>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-caption text-ink-muted">{arDate(r.reportedAt)}</span>
                  {next && (
                    <button
                      type="button"
                      onClick={() => setReportStatus(r.id, next.status)}
                      className="text-caption flex items-center gap-1 font-semibold text-deep-green"
                    >
                      <Check size={13} /> {next.label}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
