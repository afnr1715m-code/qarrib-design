import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Flag } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useReportsStore } from "../../store/reportsStore";
import { useAuthStore } from "../../store/authStore";
import type { ReportReason } from "../../types/domain";
import PillTabs from "../../components/ui/PillTabs";
import Button from "../../components/ui/Button";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "inappropriate-content", label: "محتوى غير لائق" },
  { value: "fraud-suspicion", label: "اشتباه احتيال" },
  { value: "fake-project", label: "مشروع وهمي" },
  { value: "other", label: "أخرى" },
];

export default function ReportAbuseScreen() {
  const [searchParams] = useSearchParams();
  const allProjects = useProjectsStore((s) => s.projects);
  const addReport = useReportsStore((s) => s.addReport);
  const role = useAuthStore((s) => s.role);
  const reporterType = role === "seller" ? "seller" : "customer";
  const projects = useMemo(() => allProjects.filter((p) => p.status === "accepted"), [allProjects]);

  const preselectedSlug = searchParams.get("project");
  const preselected = useMemo(
    () => (preselectedSlug ? projects.find((p) => p.slug === preselectedSlug) : undefined),
    [preselectedSlug, projects]
  );

  const [query, setQuery] = useState("");
  const [projectId, setProjectId] = useState<string | null>(preselected?.id ?? null);
  const [reason, setReason] = useState<ReportReason>("inappropriate-content");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const matches = useMemo(
    () => (query.trim() ? projects.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5) : []),
    [projects, query]
  );
  const selectedProject = projects.find((p) => p.id === projectId);

  function handleSubmit() {
    if (!selectedProject) return;
    addReport({ projectId: selectedProject.id, projectName: selectedProject.name, reporterType, reason, details });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center md:px-8">
        <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <Flag size={26} />
        </span>
        <h1 className="text-h2 mb-2 text-ink">تم استلام بلاغك</h1>
        <p className="text-body-sm text-ink-muted">سيقوم فريق قَرِّب بمراجعة البلاغ واتخاذ الإجراء المناسب.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 md:px-8">
      <h1 className="text-h1 mb-2 text-ink">الإبلاغ عن مشكلة</h1>
      <p className="text-body-sm mb-1 text-ink-muted">أبلغينا عن أي مشروع يخالف سياسات المنصة.</p>
      <p className="text-caption mb-6 font-semibold text-deep-green">
        {reporterType === "seller" ? "بتقدّمين هذا البلاغ كصاحبة مشروع مسجّلة." : "بتقدّمين هذا البلاغ كزائرة."}
      </p>

      <div className="flex flex-col gap-4">
        <label className="relative block">
          <span className="text-body-sm font-semibold text-ink">اسم المشروع</span>
          <input
            value={selectedProject ? selectedProject.name : query}
            onChange={(e) => {
              setQuery(e.target.value);
              setProjectId(null);
            }}
            placeholder="ابحثي عن اسم المشروع..."
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
          {matches.length > 0 && !projectId && (
            <div className="absolute top-full z-10 mt-1 w-full rounded-xl border border-line bg-white p-1.5 shadow-float">
              {matches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onMouseDown={() => {
                    setProjectId(p.id);
                    setQuery("");
                  }}
                  className="text-body-sm block w-full rounded-lg px-3 py-2 text-start text-ink hover:bg-warm-cream"
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </label>

        <div>
          <p className="text-body-sm mb-2 font-semibold text-ink">سبب البلاغ</p>
          <PillTabs options={REASONS} value={reason} onChange={setReason} />
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">تفاصيل البلاغ</span>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={5}
            className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <Button variant="primary" size="lg" disabled={!selectedProject || !details.trim()} onClick={handleSubmit}>
          إرسال البلاغ
        </Button>
      </div>
    </div>
  );
}
