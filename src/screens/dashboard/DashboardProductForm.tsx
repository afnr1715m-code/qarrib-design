import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ImagePlus, X, Plus, Trash2 } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import type { ProductAvailability, ProductVariantGroup } from "../../types/domain";
import Button from "../../components/ui/Button";
import PillTabs from "../../components/ui/PillTabs";
import BackLink from "../../components/ui/BackLink";
import { toPriceInput } from "../../lib/phone";

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function DashboardProductForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  const categories = useCategoriesStore((s) => s.categories);
  const products = useProductsStore((s) => s.products);
  const addProduct = useProductsStore((s) => s.addProduct);
  const updateProduct = useProductsStore((s) => s.updateProduct);

  const existing = id ? products.find((p) => p.id === id) : undefined;
  const isEdit = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? "");
  const [price, setPrice] = useState(existing?.price?.toString() ?? "");
  const [salePrice, setSalePrice] = useState(existing?.salePrice?.toString() ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const mainCategories = getMainCategories(categories);
  const [category, setCategory] = useState(existing?.category ?? getSubcategories(categories, mainCategories[0]?.id ?? "other")[0]?.id ?? "other");
  const [mainCategory, setMainCategory] = useState(() => {
    const leaf = categories.find((c) => c.id === category);
    return leaf?.parentId ?? leaf?.id ?? mainCategories[0]?.id ?? "other";
  });
  const subcategories = getSubcategories(categories, mainCategory);

  function handleMainCategoryChange(id: string) {
    setMainCategory(id);
    const firstSub = getSubcategories(categories, id)[0];
    setCategory(firstSub?.id ?? id);
  }
  const [availability, setAvailability] = useState<ProductAvailability>(existing?.availability ?? "available");
  const [prepTimeLabel, setPrepTimeLabel] = useState(existing?.prepTimeLabel ?? "");
  const [images, setImages] = useState<string[]>(existing?.images ?? []);
  const [variants, setVariants] = useState<ProductVariantGroup[]>(existing?.variants ?? []);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function handleAddImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || images.length >= 3) return;
    const dataUrl = await readAsDataUrl(file);
    setImages((imgs) => [...imgs, dataUrl]);
  }

  function addVariantGroup() {
    setVariants((v) => [...v, { label: "", options: [] }]);
  }
  function updateVariantLabel(index: number, label: string) {
    setVariants((v) => v.map((g, i) => (i === index ? { ...g, label } : g)));
  }
  function updateVariantOptions(index: number, raw: string) {
    const options = raw
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    setVariants((v) => v.map((g, i) => (i === index ? { ...g, options } : g)));
  }
  function removeVariantGroup(index: number) {
    setVariants((v) => v.filter((_, i) => i !== index));
  }

  const canSave = name.trim() && description.trim() && images.length > 0 && !saving;

  async function handleSave() {
    const payload = {
      name: name.trim(),
      price: price.trim() ? Number(price) : undefined,
      salePrice: salePrice.trim() ? Number(salePrice) : undefined,
      description: description.trim(),
      category,
      availability,
      prepTimeLabel: prepTimeLabel.trim() || undefined,
      images,
      variants: variants.filter((g) => g.label.trim() && g.options.length > 0),
    };
    setSaving(true);
    setSaveError("");
    try {
      if (isEdit && existing) {
        await updateProduct(existing.id, payload);
      } else {
        await addProduct({ ...payload, projectId: currentProjectId ?? "" });
      }
      navigate("/dashboard/products");
    } catch {
      setSaveError("حدث خطأ أثناء حفظ المنتج، حاول مرة أخرى.");
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <BackLink />
      <h1 className="text-h1 mb-5 text-ink">{isEdit ? "تعديل المنتج" : "إضافة منتج"}</h1>

      <div className="flex flex-col gap-4">
        <div>
          <p className="text-body-sm mb-2 font-semibold text-ink">صور المنتج</p>
          <div className="flex flex-wrap gap-2.5">
            {images.map((img, i) => (
              <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl bg-warm-beige">
                <img src={img} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((imgs) => imgs.filter((_, idx) => idx !== i))}
                  className="absolute end-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/70 text-white"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
            {images.length < 3 && (
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-white text-ink-muted">
                <ImagePlus size={18} />
                <input type="file" accept="image/*" className="hidden" onChange={handleAddImage} />
              </label>
            )}
          </div>
          <p className="text-caption mt-1.5 text-ink-muted">يمكن إضافة حتى 3 صور للمنتج.</p>
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">اسم المنتج</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">السعر (اتركه فارغًا لعرض «السعر عند التواصل»)</span>
            <input
              value={price}
              onChange={(e) => setPrice(toPriceInput(e.target.value))}
              inputMode="decimal"
              dir="ltr"
              placeholder="مثال: 85"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">السعر بعد الخصم (اختياري)</span>
            <input
              value={salePrice}
              onChange={(e) => setSalePrice(toPriceInput(e.target.value))}
              inputMode="decimal"
              dir="ltr"
              placeholder="مثال: 65"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
        </div>
        {salePrice.trim() && price.trim() && Number(salePrice) >= Number(price) && (
          <p className="text-caption -mt-2 font-semibold text-terracotta">
            يجب أن يكون السعر بعد الخصم أقل من السعر الأصلي ليظهر كخصم.
          </p>
        )}

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">الوصف</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <div>
          <p className="text-body-sm mb-2 font-semibold text-ink">الفئة الرئيسية</p>
          <PillTabs
            options={mainCategories.map((c) => ({ value: c.id, label: c.label }))}
            value={mainCategory}
            onChange={handleMainCategoryChange}
          />
        </div>
        {subcategories.length > 0 && (
          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">التصنيف الفرعي</p>
            <PillTabs
              options={subcategories.map((c) => ({ value: c.id, label: c.label }))}
              value={category}
              onChange={setCategory}
            />
          </div>
        )}

        <div>
          <p className="text-body-sm mb-2 font-semibold text-ink">حالة التوفر</p>
          <PillTabs
            options={[
              { value: "available", label: "متوفر" },
              { value: "unavailable", label: "غير متوفر" },
            ]}
            value={availability}
            onChange={setAvailability}
          />
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">مدة التجهيز (اختياري)</span>
          <input
            value={prepTimeLabel}
            onChange={(e) => setPrepTimeLabel(e.target.value)}
            placeholder="مثال: التحضير خلال يومين"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-body-sm font-semibold text-ink">الأحجام أو الخيارات (اختياري)</p>
            <button type="button" onClick={addVariantGroup} className="text-caption flex items-center gap-1 font-semibold text-deep-green">
              <Plus size={13} /> إضافة خيار
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {variants.map((group, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={group.label}
                  onChange={(e) => updateVariantLabel(i, e.target.value)}
                  placeholder="اسم الخيار (مثال: الحجم)"
                  className="text-body-sm w-32 rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-primary-green"
                />
                <input
                  value={group.options.join(", ")}
                  onChange={(e) => updateVariantOptions(i, e.target.value)}
                  placeholder="القيم مفصولة بفاصلة"
                  className="text-body-sm flex-1 rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-primary-green"
                />
                <button type="button" onClick={() => removeVariantGroup(i)} className="text-terracotta">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {saveError && <p className="text-caption -mt-2 font-semibold text-terracotta">{saveError}</p>}

        <div className="flex gap-2 pt-2">
          <Button variant="outline" fullWidth onClick={() => navigate("/dashboard/products")}>
            إلغاء
          </Button>
          <Button variant="primary" fullWidth disabled={!canSave} onClick={handleSave}>
            {saving ? "جارٍ الحفظ..." : "حفظ المنتج"}
          </Button>
        </div>
      </div>
    </div>
  );
}
