import { useState } from "react";
import { Plus, Trash2, ImagePlus } from "lucide-react";
import { useBannersStore } from "../../store/bannersStore";
import Button from "../../components/ui/Button";

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminBanners() {
  const banners = useBannersStore((s) => s.banners);
  const addBanner = useBannersStore((s) => s.addBanner);
  const updateBanner = useBannersStore((s) => s.updateBanner);
  const removeBanner = useBannersStore((s) => s.removeBanner);

  const [title, setTitle] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [linkTo, setLinkTo] = useState("/explore");
  const [image, setImage] = useState<string | null>(null);

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(await readAsDataUrl(file));
  }

  function handleAdd() {
    if (!title.trim() || !linkLabel.trim() || !image) return;
    addBanner({ title: title.trim(), linkLabel: linkLabel.trim(), linkTo, image });
    setTitle("");
    setLinkLabel("");
    setImage(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-h1 text-ink">إدارة البنرات</h1>

      <div className="flex flex-col gap-3">
        {banners.map((b) => (
          <div key={b.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <img src={b.image} alt="" className="h-14 w-20 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <input
                value={b.title}
                onChange={(e) => updateBanner(b.id, { title: e.target.value })}
                className="text-body-sm w-full rounded-lg border border-line px-2 py-1 outline-none focus:border-primary-green"
              />
              <p className="text-caption mt-1 text-ink-muted">{b.linkLabel} → {b.linkTo}</p>
            </div>
            <button type="button" onClick={() => removeBanner(b.id)} className="text-terracotta">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-line bg-white p-4">
        <p className="text-body-sm font-semibold text-ink">إضافة بنر جديد</p>
        <div className="flex items-center gap-3">
          <label className="flex h-16 w-24 cursor-pointer items-center justify-center rounded-xl border border-dashed border-line text-ink-muted">
            {image ? <img src={image} alt="" className="h-full w-full rounded-xl object-cover" /> : <ImagePlus size={18} />}
            <input type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
          </label>
          <div className="flex flex-1 flex-col gap-2">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان البنر" className="text-body-sm rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green" />
            <div className="flex gap-2">
              <input value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} placeholder="نص الزر" className="text-body-sm flex-1 rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green" />
              <input value={linkTo} onChange={(e) => setLinkTo(e.target.value)} placeholder="/explore" dir="ltr" className="text-body-sm flex-1 rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green" />
            </div>
          </div>
        </div>
        <Button variant="primary" icon={<Plus size={15} />} disabled={!title.trim() || !linkLabel.trim() || !image} onClick={handleAdd}>
          إضافة البنر
        </Button>
      </div>
    </div>
  );
}
