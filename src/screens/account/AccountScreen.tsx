import { useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Heart, LogOut, Store, MessageCircle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useCustomersStore } from "../../store/customersStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { arDate } from "../../lib/numerals";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import EmptyState from "../../components/ui/EmptyState";
import SectionHeader from "../../components/ui/SectionHeader";

export default function AccountScreen() {
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.role);
  const currentCustomerId = useAuthStore((s) => s.currentCustomerId);
  const displayName = useAuthStore((s) => s.profile?.displayName);
  const logout = useAuthStore((s) => s.logout);
  const favoriteProjectIds = useCustomersStore((s) => s.favoriteProjectIds);
  const favoriteProductIds = useCustomersStore((s) => s.favoriteProductIds);
  const customerContactHistory = useCustomersStore((s) => s.contactHistory);
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);

  const favoriteProjects = useMemo(
    () => projects.filter((p) => favoriteProjectIds.includes(p.id) && p.status === "accepted"),
    [favoriteProjectIds, projects]
  );
  const favoriteProducts = useMemo(
    () => products.filter((p) => favoriteProductIds.includes(p.id) && !p.isHidden),
    [favoriteProductIds, products]
  );

  const contactHistory = useMemo(() => {
    return customerContactHistory
      .map((entry) => {
        if (entry.type === "project") {
          const project = projects.find((p) => p.id === entry.id);
          if (!project) return null;
          return { ...entry, title: project.name, image: project.coverImage, href: `/shop/${project.slug}`, kind: "متجر" };
        }
        const product = products.find((p) => p.id === entry.id);
        const project = product ? projects.find((p) => p.id === product.projectId) : undefined;
        if (!product || !project) return null;
        return {
          ...entry,
          title: product.name,
          image: product.images[0],
          href: `/shop/${project.slug}/product/${product.id}`,
          kind: "منتج",
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [customerContactHistory, projects, products]);

  if (role !== "customer" || !currentCustomerId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 md:px-8">
        <EmptyState
          icon={<Heart size={26} />}
          title="سجّل دخولك كعميل"
          body="سجّل حساب بسيط لحفظ المشاريع والمنتجات المفضّلة لديك."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 text-ink">أهلًا، {displayName || "عميلتنا"} 👋</h1>
          <p className="text-body-sm text-ink-muted">هذا حسابك ومفضّلتك على قَرِّب.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate("/");
          }}
          className="text-body-sm flex items-center gap-1.5 font-semibold text-terracotta"
        >
          <LogOut size={15} /> تسجيل الخروج
        </button>
      </div>

      <div className="flex flex-col gap-10">
        <section>
          <SectionHeader title="المشاريع المفضّلة" />
          {favoriteProjects.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={<Store size={24} />} title="ما عندك مشاريع مفضّلة بعد" body="اضغط على القلب في أي متجر لحفظه هنا." />
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {favoriteProjects.map((p) => (
                <ProjectCard key={p.id} project={p} className="w-full" />
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="سجل تواصلي" />
          {contactHistory.length === 0 ? (
            <div className="mt-2">
              <EmptyState icon={<MessageCircle size={24} />} title="ما تواصلت مع أحد بعد" body="لما تضغط «تواصل عبر واتساب» في أي متجر أو منتج، يظهر هنا." />
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-2">
              {contactHistory.map((entry) => (
                <Link
                  key={`${entry.type}-${entry.id}`}
                  to={entry.href}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition-colors hover:bg-warm-cream"
                >
                  <img src={entry.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-body-sm truncate font-semibold text-ink">{entry.title}</p>
                    <p className="text-caption text-ink-muted">
                      {entry.kind} · {arDate(entry.contactedAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="المنتجات المفضّلة" />
          {favoriteProducts.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={<Heart size={24} />} title="ما عندك منتجات مفضّلة بعد" body="اضغط على القلب في أي منتج لحفظه هنا." />
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
