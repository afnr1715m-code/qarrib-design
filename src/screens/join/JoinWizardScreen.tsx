import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useAuthStore } from "../../store/authStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import { useCitiesStore } from "../../store/citiesStore";
import { slugify } from "../../lib/slug";
import { isValidSaudiPhone } from "../../lib/phone";
import Button from "../../components/ui/Button";
import PillTabs from "../../components/ui/PillTabs";

type Step = 1 | 2 | 3 | 4;

const STEP_LABELS = ["بياناتك", "مشروعك"];

export default function JoinWizardScreen() {
  const navigate = useNavigate();
  const addProject = useProjectsStore((s) => s.addProject);
  const signUpSeller = useAuthStore((s) => s.signUpSeller);
  const setCurrentProjectId = useAuthStore((s) => s.setCurrentProjectId);
  const categories = useCategoriesStore((s) => s.categories);
  const cities = useCitiesStore((s) => s.cities);

  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [emailTaken, setEmailTaken] = useState(false);

  // step 1
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // step 2
  const mainCategories = useMemo(() => getMainCategories(categories), [categories]);
  const [projectName, setProjectName] = useState("");
  const [mainCategory, setMainCategory] = useState(mainCategories[0]?.id ?? "other");
  const subcategories = useMemo(() => getSubcategories(categories, mainCategory), [categories, mainCategory]);
  const [category, setCategory] = useState(
    () => getSubcategories(categories, mainCategories[0]?.id ?? "other")[0]?.id ?? mainCategories[0]?.id ?? "other"
  );
  const [city, setCity] = useState(cities[0] ?? "الرياض");
  const [description, setDescription] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");

  const fallbackImage = useMemo(() => categories.find((c) => c.id === category)?.image ?? "", [categories, category]);

  function handleMainCategoryChange(id: string) {
    setMainCategory(id);
    const firstSub = getSubcategories(categories, id)[0];
    setCategory(firstSub?.id ?? id);
  }

  const canStep1 = ownerName.trim() && isValidSaudiPhone(ownerPhone) && email.trim().includes("@") && password.trim().length >= 6;
  const canStep2 = projectName.trim() && description.trim() && isValidSaudiPhone(whatsappNumber);

  async function handleFinalSubmit() {
    if (!canStep2 || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    setEmailTaken(false);
    try {
      const { needsEmailConfirmation, userId } = await signUpSeller({
        email: email.trim(),
        password,
        displayName: ownerName.trim(),
        phone: ownerPhone.trim(),
      });

      if (needsEmailConfirmation) {
        setStep(4);
        return;
      }

      const projectId = await addProject(userId, {
        slug: slugify(projectName) || "my-shop",
        name: projectName.trim(),
        logoImage: "",
        coverImage: fallbackImage,
        city,
        category,
        description: description.trim(),
        deliveryOptions: { delivery: true, pickup: true },
        social: { whatsappNumber: whatsappNumber.trim() },
        ownerName: ownerName.trim(),
        ownerEmail: email.trim(),
        ownerPhone: ownerPhone.trim(),
      });
      setCurrentProjectId(projectId);
      setStep(3);
    } catch (err) {
      // Supabase's query errors (PostgrestError) are plain objects with a
      // `.message` string, not `Error` instances — `String(err)` on those
      // produces the useless "[object Object]" instead of the real reason.
      const reason =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err && typeof (err as { message: unknown }).message === "string"
            ? (err as { message: string }).message
            : String(err);
      console.error("JoinWizardScreen submit failed:", err);
      if (/already registered|already exists/i.test(reason)) {
        setSubmitError("هذا البريد الإلكتروني مسجّل من قبل. جرّب تسجيل الدخول بدل إنشاء حساب جديد.");
        setEmailTaken(true);
      } else {
        setSubmitError(`حدث خطأ أثناء إنشاء الحساب: ${reason}`);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (step === 4) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <CheckCircle2 size={28} />
        </span>
        <h1 className="text-h1 text-ink">أكّد بريدك الإلكتروني</h1>
        <p className="text-body-sm text-ink-muted">
          أرسلنا رسالة تأكيد إلى <span dir="ltr">{email.trim()}</span>. افتح الرسالة واضغط رابط التأكيد، ثم سجّل
          دخولك لإكمال تسجيل مشروعك.
        </p>
        <Button variant="primary" size="lg" onClick={() => navigate("/login")}>
          تسجيل الدخول
        </Button>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <CheckCircle2 size={28} />
        </span>
        <h1 className="text-h1 text-ink">طلبك قيد المراجعة!</h1>
        <p className="text-body-sm text-ink-muted">
          شكرًا لانضمامك لقَرِّب. سيقوم فريقنا بمراجعة بيانات مشروعك، وسيتم تفعيل صفحتك بعد الموافقة. تقدر تضيف شعار
          متجرك ومنتجاتك الآن من لوحة التحكم.
        </p>
        <Button variant="primary" size="lg" onClick={() => navigate("/dashboard")}>
          الذهاب إلى لوحة التحكم
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 md:px-8">
      <div className="mb-8 flex items-center justify-center gap-3">
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as Step;
          const active = n === step;
          const done = n < step;
          return (
            <div key={label} className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-caption font-bold ${
                  done ? "bg-deep-green text-white" : active ? "border-2 border-deep-green text-deep-green" : "bg-warm-beige text-ink-muted"
                }`}
              >
                {n}
              </span>
              <span className={`text-body-sm ${active ? "font-bold text-deep-green" : "text-ink-muted"}`}>{label}</span>
              {i < STEP_LABELS.length - 1 && <span className="mx-1 h-px w-8 bg-line" />}
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-h2 text-ink">بياناتك</h2>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">الاسم الكامل</span>
            <input
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">رقم الجوال</span>
            <input
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              dir="ltr"
              placeholder="05xxxxxxxx"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
            {ownerPhone.trim() && !isValidSaudiPhone(ownerPhone) && (
              <span className="text-caption mt-1 block text-terracotta">رقم الجوال غير صحيح، تأكدي إنه يبدأ بـ ٠٥ ومكوّن من ١٠ أرقام.</span>
            )}
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">البريد الإلكتروني</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              type="email"
              placeholder="example@email.com"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">كلمة المرور</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
              type="password"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
          </label>
          <Button variant="primary" size="lg" fullWidth disabled={!canStep1} onClick={() => setStep(2)}>
            التالي
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-h2 text-ink">مشروعك</h2>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">اسم المشروع</span>
            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
          </label>
          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">الفئة</p>
            <PillTabs
              options={mainCategories.map((c) => ({ value: c.id, label: c.label }))}
              value={mainCategory}
              onChange={handleMainCategoryChange}
            />
          </div>
          {subcategories.length > 0 && (
            <PillTabs
              options={subcategories.map((c) => ({ value: c.id, label: c.label }))}
              value={category}
              onChange={setCategory}
            />
          )}
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">المدينة</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">وصف بسيط لمشروعك</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">رقم واتساب لاستقبال الطلبات</span>
            <input
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              dir="ltr"
              placeholder="05xxxxxxxx"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-3 outline-none focus:border-primary-green"
            />
            {whatsappNumber.trim() && !isValidSaudiPhone(whatsappNumber) && (
              <span className="text-caption mt-1 block text-terracotta">رقم الجوال غير صحيح، تأكدي إنه يبدأ بـ ٠٥ ومكوّن من ١٠ أرقام.</span>
            )}
          </label>
          <p className="text-caption text-ink-muted">
            تقدر تضيف شعار متجرك وصور منتجاتك لاحقًا من لوحة التحكم — خلّنا نوافق على مشروعك أول.
          </p>
          {submitError && (
            <p className="text-caption text-terracotta">
              {submitError}
              {emailTaken && (
                <>
                  {" "}
                  <Link to="/login" className="font-semibold underline">
                    تسجيل الدخول
                  </Link>
                </>
              )}
            </p>
          )}
          <div className="flex gap-2">
            <Button variant="outline" size="lg" fullWidth onClick={() => setStep(1)} disabled={submitting}>
              رجوع
            </Button>
            <Button variant="primary" size="lg" fullWidth disabled={!canStep2 || submitting} onClick={handleFinalSubmit}>
              {submitting ? "جارٍ الإرسال..." : "إرسال الطلب"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
