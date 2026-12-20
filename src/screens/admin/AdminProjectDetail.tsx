import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Check, X, AlertTriangle, Ban, Star, ExternalLink, MapPin, Phone, Mail, BadgeCheck } from "lucide-react";
import { hasDiscount } from "../../lib/price";
import { arNum, arDate } from "../../lib/numerals";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { PROJECT_STATUS_LABEL } from "../../lib/projectStatus";
import type { ProjectStatus } from "../../types/domain";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import BackLink from "../../components/ui/BackLink";
import NotFoundScreen from "../NotFoundScreen";
import { siteHost } from "../../hooks/useSeo";

export default function AdminProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const project = useProjectsStore((s) => s.projects.find((p) => p.id === id));
  const fetchProjects = useProjectsStore((s) => s.fetchProjects);
  const setStatus = useProjectsStore((s) => s.setStatus);
  const setFeatured = useProjectsStore((s) => s.setFeatured);
  const allProducts = useProductsStore((s) => s.products);
  const fetchProducts = useProductsStore((s) => s.fetchProducts);
  const products = useMemo(() => allProducts.filter((p) => p.projectId === id), [allProducts, id]);
  const categoryLabel = useCategoriesStore((s) => s.categories.find((c) => c.id === project?.category)?.label);

  useEffect(() => {
    fetchProjects();
    fetchProducts();
  }, [fetchProjects, fetchProducts]);

  const [pendingAction, setPendingAction] = useState<{ status: ProjectStatus; label: string } | null>(null);
  const [reasonText, setReasonText] = useState("");

  function requestReason(newStatus: ProjectStatus, label: string) {
    setReasonText("");
    setPendingAction({ status: newStatus, label });
  }

  function confirmReason() {
    if (!pendingAction || !project) return;
    setStatus(project.id, pendingAction.status, reasonText.trim() || undefined);
    setPendingAction(null);
  }

  if (!project) return <NotFoundScreen />;

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h1 text-ink">{project.name}</h1>
        <Badge tone={project.status === "accepted" ? "green" : "sage"}>{PROJECT_STATUS_LABEL[project.status]}</Badge>
      </div>

      {project.isFlagged && (
        <div className="mb-5 flex items-center gap-2 rounded-2xl border border-terracotta bg-terracotta-soft/30 p-3.5">
          <AlertTriangle size={16} className="shrink-0 text-terracotta" />
          <p className="text-body-sm font-semibold text-terracotta">
            تنبيه: رقم جوال صاحب هذا المشروع مرتبط بمشروع سابق تم رفضه أو إيقافه — راجع بعناية قبل القبول.
          </p>
        </div>
      )}

      <div className="mb-5 flex items-center gap-4">
        <img src={project.coverImage} alt="" className="h-24 w-32 rounded-2xl object-cover" />
        <div>
          <p className="text-body-sm text-ink">{categoryLabel} · {project.city}</p>
          <p className="text-caption text-ink-muted">انضم بتاريخ {arDate(project.joinedAt)}</p>
        </div>
      </div>

      <p className="text-body-sm mb-5 leading-relaxed text-ink-muted">{project.description}</p>

      <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
        <p className="text-caption flex items-center gap-1.5 text-ink-muted">
          <Phone size={13} /> {project.ownerPhone} ({project.ownerName})
        </p>
        <p className="text-caption flex items-center gap-1.5 text-ink-muted" dir="ltr">
          <Mail size={13} /> {project.ownerEmail}
        </p>
        <p className="text-caption flex items-center gap-1.5 text-ink-muted">
          <MapPin size={13} /> رابط المتجر: <span dir="ltr">{siteHost()}/shop/{project.slug}</span>
        </p>
        {project.maroofNumber && (
          <p className="text-caption flex items-center gap-1.5 font-semibold text-deep-green">
            <BadgeCheck size={13} /> رقم توثيق معروف: {project.maroofNumber}
          </p>
        )}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button variant="primary" size="sm" icon={<Check size={14} />} onClick={() => setStatus(project.id, "accepted")}>
          قبول
        </Button>
        <Button variant="outline" size="sm" icon={<AlertTriangle size={14} />} onClick={() => requestReason("needs-info", "ما البيانات الناقصة؟")}>
          طلب استكمال بيانات
        </Button>
        <Button variant="outline" size="sm" icon={<X size={14} />} onClick={() => requestReason("rejected", "ما سبب الرفض؟")}>
          رفض
        </Button>
        <Button variant="outline" size="sm" icon={<Ban size={14} />} onClick={() => requestReason("suspended", "ما سبب الإيقاف؟")}>
          إيقاف
        </Button>
        <Button variant="outline" size="sm" icon={<Star size={14} />} onClick={() => setFeatured(project.id, !project.isFeatured)}>
          {project.isFeatured ? "إلغاء التمييز" : "تمييز المشروع"}
        </Button>
        {project.status === "accepted" && (
          <Button variant="ghost" size="sm" icon={<ExternalLink size={14} />} onClick={() => navigate(`/shop/${project.slug}`)}>
            معاينة الصفحة
          </Button>
        )}
      </div>

      <p className="text-body-sm mb-3 font-semibold text-ink">منتجات المشروع ({arNum(products.length)})</p>
      <div className="flex flex-col gap-2">
        {products.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5">
            <img src={p.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
            <p className="text-body-sm flex-1 truncate text-ink">{p.name}</p>
            <span className="text-caption text-ink-muted">
              {hasDiscount(p)
                ? `${arNum(p.salePrice!)} ر.س (بدل ${arNum(p.price!)})`
                : p.price != null
                  ? `${arNum(p.price)} ر.س`
                  : "عند التواصل"}
            </span>
          </div>
        ))}
      </div>

      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <p className="text-body-sm mb-3 font-semibold text-ink">{pendingAction.label}</p>
            <textarea
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              rows={3}
              autoFocus
              placeholder="سيصل هذا النص إلى صاحب المشروع مباشرة"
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
