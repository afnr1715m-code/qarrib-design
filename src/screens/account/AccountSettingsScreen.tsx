import { useNavigate } from "react-router-dom";
import { CircleUser } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import AccountSettingsForms from "../../components/account/AccountSettingsForms";
import EmptyState from "../../components/ui/EmptyState";
import BackLink from "../../components/ui/BackLink";
import Button from "../../components/ui/Button";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useSeo from "../../hooks/useSeo";

/** Customer account settings (/account/settings). */
export default function AccountSettingsScreen() {
  useSeo({ title: "إعدادات الحساب", noindex: true });
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.role);
  const loading = useAuthStore((s) => s.loading);

  if (loading) return <PageSkeleton />;
  if (role !== "customer") {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <EmptyState icon={<CircleUser size={26} />} title="سجّل دخولك أولًا" body="سجّل دخولك بحسابك لتعديل إعداداته." />
        <div className="flex justify-center">
          <Button variant="primary" onClick={() => navigate("/login")}>
            تسجيل الدخول
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      <BackLink />
      <h1 className="text-h1 mb-5 text-ink">إعدادات الحساب</h1>
      <AccountSettingsForms />
    </div>
  );
}
