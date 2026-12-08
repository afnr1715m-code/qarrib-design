import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, LogOut, Store } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useCustomersStore } from "../../store/customersStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import EmptyState from "../../components/ui/EmptyState";
import SectionHeader from "../../components/ui/SectionHeader";

export default function AccountScreen() {
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.role);
  const currentCustomerId = useAuthStore((s) => s.currentCustomerId);
  const logout = useAuthStore((s) => s.logout);
  const customer = useCustomersStore((s) => s.customers.find((c) => c.id === currentCustomerId));
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);

  const favoriteProjects = useMemo(
    () => (customer ? projects.filter((p) => customer.favoriteProjectIds.includes(p.id) && p.status === "accepted") : []),
    [customer, projects]
  );
  const favoriteProducts = useMemo(
    () => (customer ? products.filter((p) => customer.favoriteProductIds.includes(p.id) && !p.isHidden) : []),
    [customer, products]
  );

  if (role !== "customer" || !customer) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 md:px-8">
        <EmptyState
          icon={<Heart size={26} />}
          title="سجّلي دخولك كعميلة"
          body="سجّلي حساب بسيط لحفظ المشاريع والمنتجات المفضّلة لديك."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 text-ink">أهلًا، {customer.name} 👋</h1>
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
              <EmptyState icon={<Store size={24} />} title="ما عندك مشاريع مفضّلة بعد" body="اضغطي على القلب في أي متجر لحفظه هنا." />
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
          <SectionHeader title="المنتجات المفضّلة" />
          {favoriteProducts.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={<Heart size={24} />} title="ما عندك منتجات مفضّلة بعد" body="اضغطي على القلب في أي منتج لحفظه هنا." />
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
