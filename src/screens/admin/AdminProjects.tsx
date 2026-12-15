import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Eye, Check, X, AlertTriangle, Ban, Star } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useCitiesStore } from "../../store/citiesStore";
import { PROJECT_STATUS_LABEL } from "../../lib/projectStatus";
import type { ProjectStatus } from "../../types/domain";
import PillTabs from "../../components/ui/PillTabs";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import InitialsAvatar from "../../components/ui/InitialsAvatar";

const STATUS_TONE: Record<ProjectStatus, "green" | "sage" | "terracotta" | "dark"> = {
  accepted: "green",
  pending: "sage",
  "needs-info": "terracotta",
  rejected: "dark",
  suspended: "dark",
};

export default function AdminProjects() {
  const projects = useProjectsStore((s) => s.projects);
  const fetchProjects = useProjectsStore((s) => s.fetchProjects);
  const setStatus = useProjectsStore((s) => s.setStatus);
  const setFeatured = useProjectsStore((s) => s.setFeatured);
  const categories = useCategoriesStore((s) => s.categories);
  const cities = useCitiesStore((s) => s.cities);

  // The global list is fetched once at app bootstrap — refetch on every
  // visit to this page so admin moderation always reflects the live
  // database, not whatever was loaded whenever this browser tab first opened.
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const [query, setQuery] = useState("");
  const [status, setStatus_] = useState<ProjectStatus | "all">("all");
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("all");

  // `window.prompt` is a native browser dialog — easy for a user to
  // accidentally suppress permanently (Safari's "Don't show more dialogs"
  // checkbox) with no visible trace, and it silently does nothing when that
  // happens. An in-page panel can't be blocked that way.
  const [pendingAction, setPendingAction] = useState<{ id: string; status: ProjectStatus; label: string } | null>(null);
  const [reasonText, setReasonText] = useState("");

  function requestReason(id: string, newStatus: ProjectStatus, label: string) {
    setReasonText("");
    setPendingAction({ id, status: newStatus, label });
  }

  function confirmReason() {
    if (!pendingAction) return;
    setStatus(pendingAction.id, pendingAction.status, reasonText.trim() || undefined);
    setPendingAction(null);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      if (status !== "all" && p.status !== status) return false;
      if (city !== "all" && p.city !== city) return false;
      if (category !== "all" && p.category !== category) return false;
      return true;
    });
  }, [projects, query, status, city, category]);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-h1 text-ink">إدارة المشاريع</h1>

      <div className="flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4">
        <Search size={16} className="text-ink-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم المشروع"
          className="text-body-sm w-full bg-transparent outline-none"
        />
      </div>

      <PillTabs
        options={[
          { value: "all", label: "الكل" },
          { value: "pending", label: "قيد المراجعة" },
          { value: "accepted", label: "مقبول" },
          { value: "needs-info", label: "يتطلب استكمال" },
          { value: "rejected", label: "مرفوض" },
          { value: "suspended", label: "موقوف" },
        ]}
        value={status}
        onChange={setStatus_}
      />
      <PillTabs options={[{ value: "all", label: "كل المدن" }, ...cities.map((c) => ({ value: c, label: c }))]} value={city} onChange={setCity} />
      <PillTabs
        options={[{ value: "all", label: "كل الفئات" }, ...categories.map((c) => ({ value: c.id, label: c.label }))]}
        value={category}
        onChange={setCategory}
      />

      {filtered.length === 0 ? (
        <EmptyState icon={<Search size={26} />} title="لا توجد نتائج مطابقة" />
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3">
              {p.logoImage ? (
                <img src={p.logoImage} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
              ) : (
                <InitialsAvatar name={p.name} className="h-12 w-12 shrink-0 rounded-xl" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-body-sm truncate font-semibold text-ink">{p.name}</p>
                <p className="text-caption text-ink-muted">{p.city}</p>
              </div>
              <Badge tone={STATUS_TONE[p.status]}>{PROJECT_STATUS_LABEL[p.status]}</Badge>
              {p.isFlagged && (
                <Badge tone="terracotta" icon={<AlertTriangle size={11} />}>
                  رقم له سجل سابق
                </Badge>
              )}
              <div className="flex items-center gap-1">
                <Link to={`/admin/projects/${p.id}`} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted" aria-label="عرض">
                  <Eye size={15} />
                </Link>
                {p.status !== "accepted" && (
                  <button type="button" onClick={() => setStatus(p.id, "accepted")} className="flex h-8 w-8 items-center justify-center rounded-full text-deep-green" aria-label="قبول">
                    <Check size={15} />
                  </button>
                )}
                {p.status !== "needs-info" && (
                  <button
                    type="button"
                    onClick={() => requestReason(p.id, "needs-info", "إيش البيانات الناقصة؟")}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-terracotta"
                    aria-label="طلب استكمال"
                  >
                    <AlertTriangle size={15} />
                  </button>
                )}
                {p.status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => requestReason(p.id, "rejected", "إيش سبب الرفض؟")}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted"
                    aria-label="رفض"
                  >
                    <X size={15} />
                  </button>
                )}
                {p.status === "accepted" && (
                  <button
                    type="button"
                    onClick={() => requestReason(p.id, "suspended", "إيش سبب الإيقاف؟")}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted"
                    aria-label="إيقاف"
                  >
                    <Ban size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFeatured(p.id, !p.isFeatured)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${p.isFeatured ? "text-terracotta" : "text-ink-muted"}`}
                  aria-label="تمييز"
                >
                  <Star size={15} fill={p.isFeatured ? "#c98a6b" : "none"} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <p className="text-body-sm mb-3 font-semibold text-ink">{pendingAction.label}</p>
            <textarea
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              rows={3}
              autoFocus
              placeholder="هذا النص بيوصل لصاحب المشروع مباشرة"
              className="text-body-sm mb-4 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
            <div className="flex gap-2">
              <Button variant="outline" fullWidth onClick={() => setPendingAction(null)}>
                إلغاء
              </Button>
              <Button variant="primary" fullWidth onClick={confirmReason}>
                تأكيد
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
