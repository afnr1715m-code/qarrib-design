import { useState } from "react";
import { ImagePlus, X, BadgeCheck } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProjectsStore } from "../../store/projectsStore";
import { slugify } from "../../lib/slug";
import { isValidSaudiPhone, normalizeSaudiPhone, toWesternDigits, PHONE_ERROR_MESSAGE } from "../../lib/phone";
import Button from "../../components/ui/Button";
import InitialsAvatar from "../../components/ui/InitialsAvatar";
import { siteHost } from "../../hooks/useSeo";

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function DashboardShopSettings() {
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  const project = useProjectsStore((s) => s.projects.find((p) => p.id === currentProjectId));
  const updateProject = useProjectsStore((s) => s.updateProject);

  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [whatsappNumber, setWhatsappNumber] = useState(project?.social.whatsappNumber ?? "");
  const [instagram, setInstagram] = useState(project?.social.instagram ?? "");
  const [tiktok, setTiktok] = useState(project?.social.tiktok ?? "");
  const [snapchat, setSnapchat] = useState(project?.social.snapchat ?? "");
  const [workingHoursLabel, setWorkingHoursLabel] = useState(project?.workingHoursLabel ?? "");
  const [delivery, setDelivery] = useState(project?.deliveryOptions.delivery ?? true);
  const [pickup, setPickup] = useState(project?.deliveryOptions.pickup ?? true);
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [logoImage, setLogoImage] = useState(project?.logoImage ?? "");
  const [coverImage, setCoverImage] = useState(project?.coverImage ?? "");
  const [maroofNumber, setMaroofNumber] = useState(project?.maroofNumber ?? "");
  const [saved, setSaved] = useState(false);

  if (!project) return null;

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(await readAsDataUrl(file));
  }

  const whatsappInvalid = !isValidSaudiPhone(whatsappNumber);

  function handleSave() {
    if (whatsappInvalid) return;
    updateProject(project!.id, {
      name: name.trim(),
      description: description.trim(),
      social: { whatsappNumber: normalizeSaudiPhone(whatsappNumber) ?? whatsappNumber.trim(), instagram: instagram.trim() || undefined, tiktok: tiktok.trim() || undefined, snapchat: snapchat.trim() || undefined },
      workingHoursLabel: workingHoursLabel.trim() || undefined,
      deliveryOptions: { delivery, pickup },
      slug: slugify(slug) || project!.slug,
      logoImage,
      coverImage,
      maroofNumber: maroofNumber.trim() || undefined,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-h1 mb-5 text-ink">إعدادات المتجر</h1>

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-white p-4 text-center">
            <span className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-warm-beige">
              {logoImage ? (
                <img src={logoImage} alt="" className="h-full w-full object-cover" />
              ) : (
                <InitialsAvatar name={name || project.name} className="h-full w-full text-h3" />
              )}
            </span>
            <label className="text-caption cursor-pointer font-semibold text-deep-green">
              تغيير الشعار
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImagePick(e, setLogoImage)} />
            </label>
            {logoImage && (
              <button type="button" onClick={() => setLogoImage("")} className="text-caption flex items-center gap-1 text-terracotta">
                <X size={11} /> إزالة الشعار
              </button>
            )}
          </div>
          <label className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-white p-4 text-center">
            <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-warm-beige">
              {coverImage ? <img src={coverImage} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={18} className="text-ink-muted" />}
            </span>
            <span className="text-caption font-semibold text-deep-green">تغيير الغلاف</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImagePick(e, setCoverImage)} />
          </label>
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">اسم المشروع</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">رابط المتجر</span>
          <div className="mt-1.5 flex items-center gap-1 rounded-xl border border-line bg-white px-3.5 py-2.5">
            <span className="text-caption shrink-0 text-ink-muted" dir="ltr">{siteHost()}/shop/</span>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} dir="ltr" className="text-body-sm w-full bg-transparent text-ink outline-none" />
          </div>
        </label>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">النبذة التعريفية</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">رقم واتساب الطلبات</span>
          <input
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(toWesternDigits(e.target.value))}
            dir="ltr"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="05xxxxxxxx"
            aria-invalid={whatsappInvalid}
            className={`text-body-sm mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 outline-none focus:border-primary-green ${
              whatsappInvalid ? "border-terracotta" : "border-line"
            }`}
          />
          {whatsappInvalid && <span className="text-caption mt-1 block text-terracotta">{PHONE_ERROR_MESSAGE}</span>}
        </label>

        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="text-caption font-semibold text-ink-muted">إنستقرام</span>
            <input value={instagram} onChange={(e) => setInstagram(e.target.value)} dir="ltr" className="text-body-sm mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-primary-green" />
          </label>
          <label className="block">
            <span className="text-caption font-semibold text-ink-muted">تيك توك</span>
            <input value={tiktok} onChange={(e) => setTiktok(e.target.value)} dir="ltr" className="text-body-sm mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-primary-green" />
          </label>
          <label className="block">
            <span className="text-caption font-semibold text-ink-muted">سناب شات</span>
            <input value={snapchat} onChange={(e) => setSnapchat(e.target.value)} dir="ltr" className="text-body-sm mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-primary-green" />
          </label>
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">ساعات العمل (اختياري)</span>
          <input
            value={workingHoursLabel}
            onChange={(e) => setWorkingHoursLabel(e.target.value)}
            placeholder="مثال: السبت - الخميس: ٩ص - ٩م"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <label className="block rounded-2xl border border-line bg-white p-4">
          <span className="text-body-sm flex items-center gap-1.5 font-semibold text-ink">
            <BadgeCheck size={15} className="text-deep-green" /> رقم توثيق معروف (اختياري)
          </span>
          <p className="text-caption mt-1 mb-2 text-ink-muted">
            إذا مسجّل في منصة "معروف" الحكومية للأسر المنتجة، أضف رقم توثيقك ليظهر شارة "موثّق" في متجرك وتطمّن عملاءك أكثر.
          </p>
          <input
            value={maroofNumber}
            onChange={(e) => setMaroofNumber(e.target.value)}
            dir="ltr"
            placeholder="مثال: MAROOF-123456"
            className="text-body-sm w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <div>
          <p className="text-body-sm mb-2 font-semibold text-ink">خيارات الاستلام والتوصيل</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDelivery((d) => !d)}
              className={`text-body-sm flex-1 rounded-xl border px-3 py-2.5 font-semibold transition-colors ${
                delivery ? "border-deep-green bg-light-sage/40 text-deep-green" : "border-line text-ink-muted"
              }`}
            >
              توصيل
            </button>
            <button
              type="button"
              onClick={() => setPickup((p) => !p)}
              className={`text-body-sm flex-1 rounded-xl border px-3 py-2.5 font-semibold transition-colors ${
                pickup ? "border-deep-green bg-light-sage/40 text-deep-green" : "border-line text-ink-muted"
              }`}
            >
              استلام
            </button>
          </div>
        </div>

        <Button variant="primary" size="lg" onClick={handleSave} disabled={whatsappInvalid}>
          {saved ? "تم الحفظ ✓" : "حفظ التغييرات"}
        </Button>
      </div>
    </div>
  );
}
