import { useState } from "react";
import { Plus, Trash2, ImagePlus } from "lucide-react";
import { useCategoriesStore } from "../../store/categoriesStore";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import Button from "../../components/ui/Button";
import PillTabs from "../../components/ui/PillTabs";

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

type NewKind = "main" | "sub";

export default function AdminCategories() {
  const categories = useCategoriesStore((s) => s.categories);
  const addCategory = useCategoriesStore((s) => s.addCategory);
  const updateCategory = useCategoriesStore((s) => s.updateCategory);
  const removeCategory = useCategoriesStore((s) => s.removeCategory);

  const mainCategories = getMainCategories(categories);

  const [newKind, setNewKind] = useState<NewKind>("sub");
  const [newParentId, setNewParentId] = useState(mainCategories[0]?.id ?? "");
  const [newLabel, setNewLabel] = useState("");
  const [newImage, setNewImage] = useState<string | null>(null);

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewImage(await readAsDataUrl(file));
  }

  function handleAdd() {
    if (!newLabel.trim() || !newImage) return;
    addCategory({
      label: newLabel.trim(),
      image: newImage,
      parentId: newKind === "sub" ? newParentId : undefined,
    });
    setNewLabel("");
    setNewImage(null);
  }

  function CategoryChip({ c, canDelete }: { c: (typeof categories)[number]; canDelete: boolean }) {
    return (
      <div className="flex w-36 flex-col items-center gap-2 rounded-2xl border border-line bg-white p-3">
        <img src={c.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
        <input
          value={c.label}
          onChange={(e) => updateCategory(c.id, { label: e.target.value })}
          className="text-caption w-full rounded-lg border border-line px-2 py-1 text-center outline-none focus:border-primary-green"
        />
        {canDelete && (
          <button type="button" onClick={() => removeCategory(c.id)} className="text-terracotta">
            <Trash2 size={13} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">إدارة التصنيفات</h1>

      <div className="flex flex-col gap-5">
        {mainCategories.map((main) => {
          const subs = getSubcategories(categories, main.id);
          return (
            <div key={main.id} className="rounded-2xl border border-line bg-warm-cream/40 p-4">
              <p className="text-body-sm mb-3 font-bold text-ink">{main.label}</p>
              <div className="flex flex-wrap gap-3">
                <CategoryChip c={main} canDelete={subs.length === 0} />
                {subs.map((sub) => (
                  <CategoryChip key={sub.id} c={sub} canDelete />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-line bg-white p-4">
        <p className="text-body-sm font-semibold text-ink">إضافة تصنيف جديد</p>

        <PillTabs
          options={[
            { value: "sub", label: "تصنيف فرعي" },
            { value: "main", label: "فئة رئيسية جديدة" },
          ]}
          value={newKind}
          onChange={setNewKind}
        />

        {newKind === "sub" && (
          <PillTabs
            options={mainCategories.map((c) => ({ value: c.id, label: c.label }))}
            value={newParentId}
            onChange={setNewParentId}
          />
        )}

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-ink-muted">
            {newImage ? <img src={newImage} alt="" className="h-full w-full rounded-xl object-cover" /> : <ImagePlus size={18} />}
            <input type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
          </label>
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="اسم التصنيف الجديد"
            className="text-body-sm h-10 flex-1 rounded-xl border border-line px-3 outline-none focus:border-primary-green"
          />
          <Button variant="primary" icon={<Plus size={15} />} disabled={!newLabel.trim() || !newImage} onClick={handleAdd}>
            إضافة
          </Button>
        </div>
      </div>
    </div>
  );
}
