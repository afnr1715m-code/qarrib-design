import { useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useAuthStore } from "../../store/authStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import { slugify } from "../../lib/slug";
import { isValidSaudiPhone, normalizeSaudiPhone, toWesternDigits, PHONE_ERROR_MESSAGE } from "../../lib/phone";
import Button from "../../components/ui/Button";
import PillTabs from "../../components/ui/PillTabs";
import CityPicker from "../../components/CityPicker";
import useSeo from "../../hooks/useSeo";

type Step = 1 | 2 | 3 | 4;

const STEP_LABELS = ["بياناتك", "مشروعك"];

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INPUT_CLASS =
  "text-body-sm mt-1.5 w-full rounded-xl border bg-white px-3.5 py-3 outline-none focus:border-primary-green";

function inputClass(invalid: boolean) {
  return `${INPUT_CLASS} ${invalid ? "border-terracotta" : "border-line"}`;
}

/** A labelled form field: "*" marks required, "(اختياري)" optional; the
 * hint shows before typing, the error replaces it once the field is touched. */
function Field({
  label,
  required = true,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-body-sm font-semibold text-ink">
        {label}
        {required ? (
          <span className="text-terracotta" aria-hidden="true">
            {" "}
            *
          </span>
        ) : (
          <span className="font-normal text-ink-muted"> (اختياري)</span>
        )}
      </label>
      {children}
      {error ? (
        <span role="alert" className="text-caption mt-1 block text-terracotta">
          {error}
        </span>
      ) : (
        hint && <span className="text-caption mt-1 block text-ink-muted">{hint}</span>
      )}
    </div>
  );
}

/** Turns a raw signup/network error into a clear Arabic message. */
function friendlyError(reason: string): string {
  if (/failed to fetch|network|load failed|timeout/i.test(reason)) {
    return "تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت ثم أعد المحاولة — بياناتك ما زالت محفوظة في النموذج.";
  }
  if (/rate limit|too many/i.test(reason)) return "محاولات كثيرة خلال وقت قصير. انتظر دقيقة ثم أعد المحاولة.";
  if (/password/i.test(reason)) return `كلمة المرور غير مقبولة. استخدم ${MIN_PASSWORD_LENGTH} أحرف أو أرقام على الأقل.`;
  if (/email/i.test(reason) && /invalid/i.test(reason)) return "البريد الإلكتروني غير صحيح. تأكد من كتابته بالشكل الصحيح.";
  return "حدث خطأ أثناء إرسال الطلب. أعد المحاولة، وإذا تكرر الخطأ تواصل معنا.";
}
export default function JoinWizardScreen() {
  const navigate = useNavigate();
  const addProject = useProjectsStore((s) => s.addProject);
  const signUpSeller = useAuthStore((s) => s.signUpSeller);
  const setCurrentProjectId = useAuthStore((s) => s.setCurrentProjectId);
  const categories = useCategoriesStore((s) => s.categories);

  useSeo({
    title: "انضم بمشروعك",
    description: "سجّل مشروعك المنزلي في قَرِّب مجانًا، واعرض منتجاتك لعملاء مدينتك وتواصل معهم مباشرة عبر واتساب.",
    noindex: true,
  });

  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [emailTaken, setEmailTaken] = useState(false);
  // Guards against a double tap firing two signups before `submitting` re-renders.
  const submitLock = useRef(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (field: string) => setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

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
  // No default city: the seller must pick one, so nobody is filed under الرياض by accident.
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");

  const fallbackImage = useMemo(() => categories.find((c) => c.id === category)?.image ?? "", [categories, category]);

  function handleMainCategoryChange(id: string) {
    setMainCategory(id);
    const firstSub = getSubcategories(categories, id)[0];
    setCategory(firstSub?.id ?? id);
  }

  const errors1 = {
    ownerName: ownerName.trim() ? "" : "اكتب اسمك الكامل.",
    ownerPhone: !ownerPhone.trim() ? "اكتب رقم جوالك." : isValidSaudiPhone(ownerPhone) ? "" : PHONE_ERROR_MESSAGE,
    email: !email.trim() ? "اكتب بريدك الإلكتروني." : EMAIL_PATTERN.test(email.trim()) ? "" : "البريد الإلكتروني غير صحيح، مثال: name@example.com",
    password:
      password.length >= MIN_PASSWORD_LENGTH && password.trim() ? "" : `كلمة المرور يجب أن تكون ${MIN_PASSWORD_LENGTH} أحرف أو أرقام على الأقل.`,
  };
  const errors2 = {
    projectName: projectName.trim() ? "" : "اكتب اسم مشروعك.",
    city: city ? "" : "اختر المدينة.",
    description: description.trim() ? "" : "اكتب وصفًا بسيطًا لمشروعك.",
    whatsappNumber: !whatsappNumber.trim() ? "اكتب رقم واتساب الطلبات." : isValidSaudiPhone(whatsappNumber) ? "" : PHONE_ERROR_MESSAGE,
  };
  const STEP1_NAMES: Record<keyof typeof errors1, string> = { ownerName: "الاسم", ownerPhone: "رقم الجوال", email: "البريد الإلكتروني", password: "كلمة المرور" };
  const STEP2_NAMES: Record<keyof typeof errors2, string> = { projectName: "اسم المشروع", city: "المدينة", description: "وصف المشروع", whatsappNumber: "رقم واتساب" };
  const missing1 = (Object.keys(errors1) as (keyof typeof errors1)[]).filter((k) => errors1[k]).map((k) => STEP1_NAMES[k]);
  const missing2 = (Object.keys(errors2) as (keyof typeof errors2)[]).filter((k) => errors2[k]).map((k) => STEP2_NAMES[k]);
  const canStep1 = missing1.length === 0;
  const canStep2 = missing2.length === 0;
  const showError = (field: string, message: string) => (touched[field] && message ? message : undefined);

  async function handleFinalSubmit() {
    if (!canStep2 || submitting || submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    setSubmitError("");
    setEmailTaken(false);
    try {
      const projectDraft = {
        slug: slugify(projectName) || "my-shop",
        name: projectName.trim(),
        logoImage: "",
        coverImage: fallbackImage,
        city,
        category,
        description: description.trim(),
        deliveryOptions: { delivery: true, pickup: true },
        social: { whatsappNumber: normalizeSaudiPhone(whatsappNumber) ?? whatsappNumber.trim() },
        ownerName: ownerName.trim(),
        ownerEmail: email.trim(),
        ownerPhone: normalizeSaudiPhone(ownerPhone) ?? ownerPhone.trim(),
      };
      const { needsEmailConfirmation, userId } = await signUpSeller({
        email: email.trim(),
        password,
        displayName: ownerName.trim(),
        phone: normalizeSaudiPhone(ownerPhone) ?? ownerPhone.trim(),
        pendingProject: projectDraft,
      });

      if (needsEmailConfirmation) {
        // The project is created from projectDraft on the first sign-in after
        // the email is confirmed (authStore.createPendingProject).
        setStep(4);
        return;
      }

      // Signed in straight away: signUpSeller has usually created the project
      // from the saved draft already — only insert it here if it hasn't.
      const projectId = useAuthStore.getState().currentProjectId ?? (await addProject(userId, projectDraft));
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
      } else if (/phone|profiles_phone_key/i.test(reason) && /duplicate|unique|23505/i.test(reason)) {
        setSubmitError("رقم الجوال هذا مسجّل لحساب آخر. استخدم رقمًا آخر أو سجّل الدخول بحسابك.");
      } else {
        setSubmitError(friendlyError(reason));
      }
    } finally {
      submitLock.current = false;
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
          شكرًا لانضمامك إلى قَرِّب. سيراجع فريقنا بيانات مشروعك، وتظهر صفحتك للزوار بعد الموافقة. تقدر تتابع حالة
          طلبك وتضيف شعار متجرك ومنتجاتك الآن من لوحة التحكم.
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
          <p className="text-caption -mt-2 text-ink-muted">
            الحقول المعلّمة بـ <span className="text-terracotta">*</span> إلزامية.
          </p>
          <Field label="الاسم الكامل" htmlFor="join-owner-name" error={showError("ownerName", errors1.ownerName)}>
            <input
              id="join-owner-name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              onBlur={() => touch("ownerName")}
              autoComplete="name"
              aria-invalid={!!showError("ownerName", errors1.ownerName)}
              className={inputClass(!!showError("ownerName", errors1.ownerName))}
            />
          </Field>
          <Field
            label="رقم الجوال"
            htmlFor="join-owner-phone"
            hint="رقم سعودي يبدأ بـ 05، ويقبل الأرقام العربية أو الإنجليزية."
            error={showError("ownerPhone", errors1.ownerPhone)}
          >
            <input
              id="join-owner-phone"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(toWesternDigits(e.target.value))}
              onBlur={() => touch("ownerPhone")}
              dir="ltr"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="05xxxxxxxx"
              aria-invalid={!!showError("ownerPhone", errors1.ownerPhone)}
              className={inputClass(!!showError("ownerPhone", errors1.ownerPhone))}
            />
          </Field>
          <Field label="البريد الإلكتروني" htmlFor="join-email" error={showError("email", errors1.email)}>
            <input
              id="join-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => touch("email")}
              dir="ltr"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="example@email.com"
              aria-invalid={!!showError("email", errors1.email)}
              className={inputClass(!!showError("email", errors1.email))}
            />
          </Field>
          <Field
            label="كلمة المرور"
            htmlFor="join-password"
            hint={`${MIN_PASSWORD_LENGTH} أحرف أو أرقام على الأقل.`}
            error={showError("password", errors1.password)}
          >
            <div className="relative">
              <input
                id="join-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => touch("password")}
                dir="ltr"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                aria-invalid={!!showError("password", errors1.password)}
                className={`${inputClass(!!showError("password", errors1.password))} pl-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                className="absolute inset-y-0 mt-1.5 flex items-center px-3.5 text-ink-muted end-0"
              >
                {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            </div>
          </Field>
          <Button variant="primary" size="lg" fullWidth disabled={!canStep1} onClick={() => setStep(2)}>
            التالي
          </Button>
          {!canStep1 && (
            <p className="text-caption -mt-2 text-center text-ink-muted" aria-live="polite">
              لإكمال الخطوة: {missing1.join("، ")}
            </p>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-h2 text-ink">مشروعك</h2>
          <p className="text-caption -mt-2 text-ink-muted">
            الحقول المعلّمة بـ <span className="text-terracotta">*</span> إلزامية.
          </p>
          <Field label="اسم المشروع" htmlFor="join-project-name" error={showError("projectName", errors2.projectName)}>
            <input
              id="join-project-name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={() => touch("projectName")}
              aria-invalid={!!showError("projectName", errors2.projectName)}
              className={inputClass(!!showError("projectName", errors2.projectName))}
            />
          </Field>
          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">
              الفئة<span className="text-terracotta" aria-hidden="true"> *</span>
            </p>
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
          <Field label="المدينة" htmlFor="join-city" hint="ابحث باسم المدينة أو المنطقة." error={showError("city", errors2.city)}>
            <CityPicker
              id="join-city"
              value={city}
              onChange={(c) => {
                setCity(c);
                touch("city");
              }}
              invalid={!!showError("city", errors2.city)}
              className="mt-1.5"
            />
          </Field>
          <Field label="وصف بسيط لمشروعك" htmlFor="join-description" error={showError("description", errors2.description)}>
            <textarea
              id="join-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => touch("description")}
              rows={3}
              aria-invalid={!!showError("description", errors2.description)}
              className={`${inputClass(!!showError("description", errors2.description))} resize-none`}
            />
          </Field>
          <Field
            label="رقم واتساب لاستقبال الطلبات"
            htmlFor="join-whatsapp"
            hint="يصل عليه تواصل العملاء. رقم سعودي يبدأ بـ 05."
            error={showError("whatsappNumber", errors2.whatsappNumber)}
          >
            <input
              id="join-whatsapp"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(toWesternDigits(e.target.value))}
              onBlur={() => touch("whatsappNumber")}
              dir="ltr"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="05xxxxxxxx"
              aria-invalid={!!showError("whatsappNumber", errors2.whatsappNumber)}
              className={inputClass(!!showError("whatsappNumber", errors2.whatsappNumber))}
            />
          </Field>
          <p className="text-caption text-ink-muted">
            تقدر تضيف شعار متجرك وصور منتجاتك لاحقًا من لوحة التحكم بعد إرسال الطلب.
          </p>
          {submitError && (
            <p role="alert" className="text-caption text-terracotta">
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
          <p className="text-caption text-ink-muted">
            بإرسال الطلب، أنت توافق على{" "}
            <Link to="/terms" target="_blank" className="font-semibold text-deep-green underline">
              الشروط والأحكام
            </Link>{" "}
            و
            <Link to="/privacy" target="_blank" className="font-semibold text-deep-green underline">
              سياسة الخصوصية
            </Link>
            .
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="lg" fullWidth onClick={() => setStep(1)} disabled={submitting}>
              رجوع
            </Button>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!canStep2 || submitting}
              aria-busy={submitting}
              onClick={handleFinalSubmit}
            >
              {submitting ? "جارٍ الإرسال..." : "إرسال الطلب"}
            </Button>
          </div>
          {!canStep2 && !submitting && (
            <p className="text-caption -mt-2 text-center text-ink-muted" aria-live="polite">
              لإرسال الطلب أكمل: {missing2.join("، ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
