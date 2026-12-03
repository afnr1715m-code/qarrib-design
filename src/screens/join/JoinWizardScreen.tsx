import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ImagePlus, Store } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useAuthStore } from "../../store/authStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import { useCitiesStore } from "../../store/citiesStore";
import { slugify } from "../../lib/slug";
import Button from "../../components/ui/Button";
import PillTabs from "../../components/ui/PillTabs";
import InitialsAvatar from "../../components/ui/InitialsAvatar";

type Step = 1 | 2 | 3 | 4;

const STEP_LABELS = ["بياناتك", "مشروعك", "تخصيص المتجر", "المراجعة"];

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function JoinWizardScreen() {
  const navigate = useNavigate();
  const addProject = useProjectsStore((s) => s.addProject);
  const loginAsSeller = useAuthStore((s) => s.loginAsSeller);
  const categories = useCategoriesStore((s) => s.categories);
  const cities = useCitiesStore((s) => s.cities);

  const [step, setStep] = useState<Step>(1);

  // step 1
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [password, setPassword] = useState("");

  // step 2
  const mainCategories = useMemo(() => getMainCategories(categories), [categories]);
  const [projectName, setProjectName] = useState("");
  const [mainCategory, setMainCategory] = useState(mainCategories[0]?.id ?? "other");
  const subcategories = useMemo(
    () => getSubcategories(categories, mainCategory),
    [categories, mainCategory]
  );
  const [category, setCategory] = useState(
    () => getSubcategories(categories, mainCategories[0]?.id ?? "other")[0]?.id ?? mainCategories[0]?.id ?? "other"
  );
  const [city, setCity] = useState(cities[0] ?? "الرياض");
  const [description, setDescription] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [instagram, setInstagram] = useState("");

  // step 3
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [delivery, setDelivery] = useState(true);
  const [pickup, setPickup] = useState(true);

  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const effectiveSlug = slugTouched ? slug : slugify(projectName) || "my-shop";
  const fallbackImage = useMemo(() => categories.find((c) => c.id === category)?.image, [categories, category]);

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readAsDataUrl(file);
    setter(dataUrl);
  }

  function handleMainCategoryChange(id: string) {
    setMainCategory(id);
    const firstSub = getSubcategories(categories, id)[0];
    setCategory(firstSub?.id ?? id);
  }

  const canStep1 = ownerName.trim() && ownerPhone.trim().length >= 9 && ownerEmail.trim() && password.trim().length >= 4;
  const canStep2 = projectName.trim() && description.trim() && whatsappNumber.trim().length >= 9;

  function handleFinalSubmit() {
    const id = addProject({
      slug: effectiveSlug,
      name: projectName.trim(),
      logoImage: logoImage ?? "",
      coverImage: coverImage ?? fallbackImage ?? "",
      city,
      category,
      description: description.trim(),
      deliveryOptions: { delivery, pickup },
      social: { whatsappNumber: whatsappNumber.trim(), instagram: instagram.trim() || undefined },
      ownerName: ownerName.trim(),
      ownerEmail: ownerEmail.trim(),
      ownerPhone: ownerPhone.trim(),
    });
    loginAsSeller(id);
    setSubmittedId(id);
    setStep(4);
  }

  if (step === 4 && submittedId) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <CheckCircle2 size={28} />
        </span>
        <h1 className="text-h1 text-ink">طلبك قيد المراجعة!</h1>
        <p className="text-body-sm text-ink-muted">
          شكرًا لانضمامك لقَرِّب. سيقوم فريقنا بمراجعة بيانات مشروعك، وسيتم تفعيل صفحتك بعد الموافقة. يمكنك متابعة حالة
          طلبك من لوحة التحكم الخاصة بك.
        </p>
        <Button variant="primary" size="lg" onClick={() => navigate("/dashboard")}>
          الذهاب إلى لوحة التحكم
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:px-8">
      <div className="mb-8 flex items-center justify-between">
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as Step;
          const active = n === step;
          const done = n < step;
          return (
            <div key={label} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-caption font-bold ${
                  done ? "bg-deep-green text-white" : active ? "border-2 border-deep-green text-deep-green" : "bg-warm-beige text-ink-muted"
                }`}
              >
                {n}
              </span>
              <span className={`text-caption text-center ${active ? "font-bold text-deep-green" : "text-ink-muted"}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-h2 text-ink">بياناتك الشخصية</h2>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">الاسم الكامل</span>
            <input
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">رقم الجوال</span>
            <input
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              dir="ltr"
              placeholder="05xxxxxxxx"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">البريد الإلكتروني</span>
            <input
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              dir="ltr"
              type="email"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">كلمة المرور</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
              type="password"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <Button variant="primary" size="lg" disabled={!canStep1} onClick={() => setStep(2)}>
            التالي
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-h2 text-ink">بيانات المشروع</h2>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">اسم المشروع</span>
            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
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
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">المدينة</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">وصف المشروع</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">رقم واتساب لاستقبال الطلبات</span>
            <input
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              dir="ltr"
              placeholder="05xxxxxxxx"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">حساب إنستقرام (اختياري)</span>
            <input
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              dir="ltr"
              placeholder="username"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <p className="text-caption text-ink-muted">المستندات والتراخيص (عند الحاجة) يمكن إرسالها لاحقًا لفريق المراجعة.</p>
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={() => setStep(1)}>
              رجوع
            </Button>
            <Button variant="primary" fullWidth disabled={!canStep2} onClick={() => setStep(3)}>
              التالي
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-5">
          <h2 className="text-h2 text-ink">تخصيص المتجر</h2>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-white p-4 text-center">
              <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-warm-beige">
                {logoImage ? (
                  <img src={logoImage} alt="" className="h-full w-full object-cover" />
                ) : projectName.trim() ? (
                  <InitialsAvatar name={projectName} className="h-full w-full rounded-full text-xl" />
                ) : (
                  <ImagePlus size={20} className="text-ink-muted" />
                )}
              </span>
              <span className="text-caption font-semibold text-deep-green">رفع الشعار</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImagePick(e, setLogoImage)} />
            </label>
            <label className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-white p-4 text-center">
              <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-warm-beige">
                {coverImage || fallbackImage ? (
                  <img src={coverImage ?? fallbackImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus size={20} className="text-ink-muted" />
                )}
              </span>
              <span className="text-caption font-semibold text-deep-green">رفع صورة الغلاف</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImagePick(e, setCoverImage)} />
            </label>
          </div>

          <label className="block">
            <span className="text-body-sm font-semibold text-ink">رابط المتجر الخاص</span>
            <div className="mt-1.5 flex items-center gap-1 rounded-xl border border-line bg-white px-3.5 py-2.5">
              <span className="text-caption text-ink-muted" dir="ltr">
                qarrib.sa/shop/
              </span>
              <input
                value={effectiveSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                dir="ltr"
                className="text-body-sm w-full bg-transparent text-ink outline-none"
              />
            </div>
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

          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">معاينة صفحة متجرك</p>
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-warm-beige">
                {logoImage ? (
                  <img src={logoImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  <InitialsAvatar name={projectName || "؟"} className="h-full w-full rounded-xl" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-body-sm truncate font-semibold text-ink">{projectName || "اسم مشروعك"}</p>
                <p className="text-caption flex items-center gap-1 text-ink-muted">
                  <Store size={11} /> {city}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={() => setStep(2)}>
              رجوع
            </Button>
            <Button variant="primary" fullWidth onClick={handleFinalSubmit}>
              إرسال الطلب للمراجعة
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
