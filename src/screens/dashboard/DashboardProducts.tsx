import { useMemo, useState } from "react";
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
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);

  const products = useMemo(
    () => allProducts.filter((p) => p.projectId === currentProjectId).sort((a, b) => a.sortOrder - b.sortOrder),
    [allProducts, currentProjectId]
  );

  async function move(index: number, dir: -1 | 1) {
    const target = products[index + dir];
    const current = products[index];
    if (!target) return;
    await updateProduct(current.id, { sortOrder: target.sortOrder });
    await updateProduct(target.id, { sortOrder: current.sortOrder });
  }

  async function confirmDeleteProduct() {
    if (!confirmDelete) return;
    await removeProduct(confirmDelete.id);
    setConfirmDelete(null);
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
                  onClick={() => setConfirmDelete({ id: p.id, name: p.name })}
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

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <p className="text-body-sm mb-4 font-semibold text-ink">
              هل تريدين حذف منتج «{confirmDelete.name}»؟ لا يمكن التراجع عن الحذف.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" fullWidth onClick={() => setConfirmDelete(null)}>
                إلغاء
              </Button>
              <Button variant="primary" fullWidth onClick={confirmDeleteProduct}>
                حذف
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
