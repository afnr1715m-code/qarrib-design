import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import PillTabs from "../../components/ui/PillTabs";
import InitialsAvatar from "../../components/ui/InitialsAvatar";

type Tab = "projects" | "products";

export default function AdminFeatured() {
  const [tab, setTab] = useState<Tab>("projects");
  const allProjects = useProjectsStore((s) => s.projects);
  const fetchProjects = useProjectsStore((s) => s.fetchProjects);
  const setFeatured = useProjectsStore((s) => s.setFeatured);
  const allProducts = useProductsStore((s) => s.products);
  const fetchProducts = useProductsStore((s) => s.fetchProducts);
  const updateProduct = useProductsStore((s) => s.updateProduct);
  const projects = useMemo(() => allProjects.filter((p) => p.status === "accepted"), [allProjects]);
  const products = useMemo(() => allProducts.filter((p) => !p.isHidden), [allProducts]);

  useEffect(() => {
    fetchProjects();
    fetchProducts();
  }, [fetchProjects, fetchProducts]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-h1 text-ink">المحتوى المميز</h1>
      <PillTabs
        options={[
          { value: "projects", label: "المشاريع" },
          { value: "products", label: "المنتجات" },
        ]}
        value={tab}
        onChange={setTab}
      />

      <div className="flex flex-col gap-2.5">
        {tab === "projects"
          ? projects.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                {p.logoImage ? (
                  <img src={p.logoImage} alt="" className="h-11 w-11 rounded-xl object-cover" />
                ) : (
                  <InitialsAvatar name={p.name} className="h-11 w-11 rounded-xl" />
                )}
                <p className="text-body-sm flex-1 truncate text-ink">{p.name}</p>
                <button
                  type="button"
                  onClick={() => setFeatured(p.id, !p.isFeatured)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-caption font-semibold transition-colors ${
                    p.isFeatured ? "bg-terracotta-soft/40 text-terracotta" : "bg-warm-beige text-ink-muted"
                  }`}
                >
                  <Star size={13} fill={p.isFeatured ? "#c98a6b" : "none"} />
                  {p.isFeatured ? "مميز" : "تمييز"}
                </button>
              </div>
            ))
          : products.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <img src={p.images[0]} alt="" className="h-11 w-11 rounded-xl object-cover" />
                <p className="text-body-sm flex-1 truncate text-ink">{p.name}</p>
                <button
                  type="button"
                  onClick={() => updateProduct(p.id, { isFeatured: !p.isFeatured })}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-caption font-semibold transition-colors ${
                    p.isFeatured ? "bg-terracotta-soft/40 text-terracotta" : "bg-warm-beige text-ink-muted"
                  }`}
                >
                  <Star size={13} fill={p.isFeatured ? "#c98a6b" : "none"} />
                  {p.isFeatured ? "مميز" : "تمييز"}
                </button>
              </div>
            ))}
      </div>
    </div>
  );
}
