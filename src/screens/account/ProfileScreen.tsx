import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import Button from "../../components/ui/Button";

export default function ProfileScreen() {
  const navigate = useNavigate();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const phone = useAuthStore((s) => s.phone);
  const name = useAuthStore((s) => s.name);
  const updateName = useAuthStore((s) => s.updateName);

  const [draftName, setDraftName] = useState(name);
  const [saved, setSaved] = useState(false);

  if (!isLoggedIn) {
    return (
      <StackScreen header={<ScreenHeader title="الملف الشخصي" />}>
        <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-h3 text-ink">سجّلي الدخول للوصول لملفك الشخصي</p>
          <Button variant="primary" onClick={() => navigate("/account/login")}>
            تسجيل الدخول
          </Button>
        </div>
      </StackScreen>
    );
  }

  return (
    <StackScreen header={<ScreenHeader title="الملف الشخصي" />}>
      <div className="flex flex-col gap-5 px-5 py-6">
        <div className="flex flex-col items-center gap-2">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
            <User size={32} />
          </span>
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">الاسم</span>
          <input
            value={draftName}
            onChange={(e) => {
              setDraftName(e.target.value);
              setSaved(false);
            }}
            placeholder="اسمك الكامل"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
          />
        </label>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">رقم الجوال</span>
          <input
            value={phone ?? ""}
            disabled
            dir="ltr"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-warm-cream/60 px-3.5 py-2.5 text-ink-muted outline-none"
          />
        </label>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => {
            updateName(draftName.trim());
            setSaved(true);
          }}
        >
          {saved ? "تم الحفظ ✓" : "حفظ التغييرات"}
        </Button>
      </div>
    </StackScreen>
  );
}
