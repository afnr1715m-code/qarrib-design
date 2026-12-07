import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, ShieldCheck } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProjectsStore } from "../../store/projectsStore";
import PillTabs from "../../components/ui/PillTabs";
import Button from "../../components/ui/Button";
import BackLink from "../../components/ui/BackLink";

type Role = "seller" | "admin";

export default function LoginScreen() {
  const navigate = useNavigate();
  const projects = useProjectsStore((s) => s.projects);
  const loginAsSeller = useAuthStore((s) => s.loginAsSeller);
  const loginAsAdmin = useAuthStore((s) => s.loginAsAdmin);

  const [role, setRole] = useState<Role>("seller");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit() {
    if (role === "admin") {
      loginAsAdmin();
      navigate("/admin");
      return;
    }
    const match = projects.find((p) => p.ownerPhone.replace(/\D/g, "") === phone.replace(/\D/g, ""));
    loginAsSeller(match?.id ?? projects[0]?.id ?? "proj1");
    navigate("/dashboard");
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-10 md:px-8">
      <BackLink className="me-auto mb-0" />
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
        {role === "seller" ? <Store size={26} /> : <ShieldCheck size={26} />}
      </span>
      <div className="text-center">
        <h1 className="text-h1 text-ink">تسجيل الدخول</h1>
        <p className="text-body-sm mt-1 text-ink-muted">دخول خاص بأصحاب المشاريع وفريق إدارة قَرِّب.</p>
      </div>

      <PillTabs
        options={[
          { value: "seller", label: "صاحب مشروع" },
          { value: "admin", label: "فريق الإدارة" },
        ]}
        value={role}
        onChange={setRole}
      />

      <div className="flex w-full flex-col gap-4">
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">رقم الجوال</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            dir="ltr"
            placeholder="05xxxxxxxx"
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
            placeholder="••••••••"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>
        <p className="text-caption text-ink-muted">هذه معاينة توضيحية — أي رقم جوال وكلمة مرور تعملان لتسجيل الدخول.</p>

        <Button variant="primary" size="lg" fullWidth onClick={handleSubmit}>
          دخول
        </Button>
      </div>
    </div>
  );
}
