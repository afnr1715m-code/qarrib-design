import { Flag, Check } from "lucide-react";
import { useReportsStore } from "../../store/reportsStore";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";

const REASON_LABEL: Record<string, string> = {
  "inappropriate-content": "محتوى غير لائق",
  "fraud-suspicion": "اشتباه احتيال",
  "fake-project": "مشروع وهمي",
  other: "أخرى",
};

export default function AdminReports() {
  const reports = useReportsStore((s) => s.reports);
  const resolveReport = useReportsStore((s) => s.resolveReport);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-h1 text-ink">البلاغات</h1>

      {reports.length === 0 ? (
        <EmptyState icon={<Flag size={26} />} title="لا توجد بلاغات" />
      ) : (
        <div className="flex flex-col gap-2.5">
          {reports.map((r) => (
            <div key={r.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-body-sm font-semibold text-ink">{r.projectName}</p>
                <Badge tone={r.resolved ? "sage" : "terracotta"}>{r.resolved ? "تمت المعالجة" : "جديد"}</Badge>
              </div>
              <p className="text-caption font-semibold text-ink-muted">{REASON_LABEL[r.reason]}</p>
              <p className="text-body-sm text-ink-muted">{r.details}</p>
              <div className="flex items-center justify-between">
                <span className="text-caption text-ink-muted">{r.reportedAt}</span>
                {!r.resolved && (
                  <button
                    type="button"
                    onClick={() => resolveReport(r.id)}
                    className="text-caption flex items-center gap-1 font-semibold text-deep-green"
                  >
                    <Check size={13} /> تمت المعالجة
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
