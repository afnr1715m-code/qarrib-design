import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Flag } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useReportsStore } from "../../store/reportsStore";
import { useAuthStore } from "../../store/authStore";
import type { ReportReason } from "../../types/domain";
import { textMatches } from "../../lib/arabic";
import { isValidSaudiPhone, normalizeSaudiPhone, toWesternDigits, PHONE_ERROR_MESSAGE } from "../../lib/phone";
import PillTabs from "../../components/ui/PillTabs";
import Button from "../../components/ui/Button";
import BackLink from "../../components/ui/BackLink";
import useSeo from "../../hooks/useSeo";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "inappropriate-content", label: "محتوى غير لائق" },
  { value: "fraud-suspicion", label: "اشتباه احتيال" },
  { value: "fake-project", label: "مشروع وهمي" },
  { value: "other", label: "أخرى" },
];

export default function ReportAbuseScreen() {
  useSeo({ title: "الإبلاغ عن مشكلة", noindex: true });
  const [searchParams] = useSearchParams();
  const allProjects = useProjectsStore((s) => s.projects);
  const addReport = useReportsStore((s) => s.addReport);
  const role = useAuthStore((s) => s.role);
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  const reporterType = role === "seller" ? "seller" : "customer";
  const projects = useMemo(() => allProjects.filter((p) => p.status === "accepted"), [allProjects]);
  const ownProject = useMemo(
    () => (role === "seller" ? allProjects.find((p) => p.id === currentProjectId) : undefined),
    [role, currentProjectId, allProjects]
  );

  const preselectedSlug = searchParams.get("project");
  const preselected = useMemo(
    () => (preselectedSlug ? projects.find((p) => p.slug === preselectedSlug) : undefined),
    [preselectedSlug, projects]
  );

  const [query, setQuery] = useState("");
  const [projectId, setProjectId] = useState<string | null>(preselected?.id ?? null);
  const [reason, setReason] = useState<ReportReason>("inappropriate-content");
  const [details, setDetails] = useState("");
  const [reporterName, setReporterName] = useState(ownProject?.ownerName ?? "");
  const [reporterPhone, setReporterPhone] = useState(ownProject?.ownerPhone ?? "");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const matches = useMemo(
    () => (query.trim() ? projects.filter((p) => textMatches(query, p.name)).slice(0, 5) : []),
    [projects, query]
  );
  const selectedProject = projects.find((p) => p.id === projectId);

  // Optional field: empty is fine, but a filled-in number must be valid.
  const phoneInvalid = reporterPhone.trim() !== "" && !isValidSaudiPhone(reporterPhone);

  async function handleSubmit() {
    if (!selectedProject || phoneInvalid || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      await addReport({
        projectId: selectedProject.id,
        projectName: selectedProject.name,
        reporterType,
        reporterName: reporterName.trim() || undefined,
        reporterPhone: reporterPhone.trim() ? (normalizeSaudiPhone(reporterPhone) ?? undefined) : undefined,
        reason,
        details,
      });
      setSubmitted(true);
    } catch {
      setSubmitError("حدث خطأ أثناء إرسال البلاغ، حاول مرة أخرى.");
      setSubmitting(false);
    }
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
      <BackLink />
      <h1 className="text-h1 mb-2 text-ink">الإبلاغ عن مشكلة</h1>
      <p className="text-body-sm mb-1 text-ink-muted">أبلغنا عن أي مشروع يخالف سياسات المنصة.</p>
      <p className="text-caption mb-6 font-semibold text-deep-green">
        {reporterType === "seller" ? "ستقدّم هذا البلاغ كصاحب مشروع مسجّل." : "ستقدّم هذا البلاغ كزائر."}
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
            placeholder="ابحث عن اسم المشروع..."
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

        <div className="rounded-2xl border border-line bg-warm-cream p-4">
          <p className="text-body-sm font-semibold text-ink">بياناتك للتواصل (اختياري)</p>
          <p className="text-caption mt-1 mb-3 text-ink-muted">
            اترك اسمك ورقم جوالك إذا أردت أن يتواصل معك فريق قَرِّب بخصوص هذا البلاغ.
          </p>
          <div className="flex flex-col gap-3">
            <label className="block">
              <span className="text-caption font-semibold text-ink-muted">اسمك</span>
              <input
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="مثال: نورة"
                className="text-body-sm mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
              />
            </label>
            <label className="block">
              <span className="text-caption font-semibold text-ink-muted">رقم الجوال / واتساب</span>
              <input
                value={reporterPhone}
                onChange={(e) => setReporterPhone(toWesternDigits(e.target.value))}
                placeholder="05xxxxxxxx"
                dir="ltr"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                aria-invalid={phoneInvalid}
                className={`text-body-sm mt-1 w-full rounded-xl border bg-white px-3.5 py-2.5 outline-none focus:border-primary-green ${
                  phoneInvalid ? "border-terracotta" : "border-line"
                }`}
              />
              {phoneInvalid && <span className="text-caption mt-1 block text-terracotta">{PHONE_ERROR_MESSAGE}</span>}
            </label>
          </div>
        </div>

        {submitError && <p className="text-caption font-semibold text-terracotta">{submitError}</p>}

        <Button variant="primary" size="lg" disabled={!selectedProject || !details.trim() || phoneInvalid || submitting} onClick={handleSubmit}>
          {submitting ? "جارٍ الإرسال..." : "إرسال البلاغ"}
        </Button>
      </div>
    </div>
  );
}
