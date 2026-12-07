import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, EyeOff, Eye, ArrowUp, ArrowDown, Package } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProductsStore } from "../../store/productsStore";
import { hasDiscount } from "../../lib/price";
import { arNum } from "../../lib/numerals";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";

export default function DashboardProducts() {
  const navigate = useNavigate();
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  const allProducts = useProductsStore((s) => s.products);
  const updateProduct = useProductsStore((s) => s.updateProduct);
  const removeProduct = useProductsStore((s) => s.removeProduct);
  const toggleHidden = useProductsStore((s) => s.toggleHidden);

  const products = useMemo(
    () => allProducts.filter((p) => p.projectId === currentProjectId).sort((a, b) => a.sortOrder - b.sortOrder),
    [allProducts, currentProjectId]
  );

  function move(index: number, dir: -1 | 1) {
    const target = products[index + dir];
    const current = products[index];
    if (!target) return;
    updateProduct(current.id, { sortOrder: target.sortOrder });
    updateProduct(target.id, { sortOrder: current.sortOrder });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-h1 text-ink">المنتجات</h1>
        <Button variant="primary" icon={<Plus size={15} />} onClick={() => navigate("/dashboard/products/new")}>
          إضافة منتج
        </Button>
      </div>

      {products.length === 0 ? (
        <EmptyState icon={<Package size={26} />} title="لا توجد منتجات بعد" body="أضف أول منتج ليظهر في متجرك." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {products.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
              <img src={p.images[0]} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-body-sm truncate font-semibold text-ink">{p.name}</p>
                <p className="text-caption text-ink-muted">
                  {hasDiscount(p) ? (
                    <>
                      <span className="font-semibold text-deep-green">{arNum(p.salePrice!)} ر.س</span>{" "}
                      <span className="line-through">{arNum(p.price!)} ر.س</span>
                    </>
                  ) : p.price != null ? (
                    `${arNum(p.price)} ر.س`
                  ) : (
                    "السعر عند التواصل"
                  )}{" "}
                  · {p.availability === "available" ? "متوفر" : "غير متوفر"}
                  {p.isHidden && " · مخفي"}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted disabled:opacity-30"
                  aria-label="تحريك للأعلى"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === products.length - 1}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted disabled:opacity-30"
                  aria-label="تحريك للأسفل"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleHidden(p.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted"
                  aria-label={p.isHidden ? "إظهار" : "إخفاء"}
                >
                  {p.isHidden ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <Link
                  to={`/dashboard/products/${p.id}/edit`}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-deep-green"
                  aria-label="تعديل"
                >
                  <Pencil size={14} />
                </Link>
                <button
                  type="button"
                  onClick={() => removeProduct(p.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-terracotta"
                  aria-label="حذف"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
