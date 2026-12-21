import AccountSettingsForms from "../../components/account/AccountSettingsForms";

/** Seller account settings (/dashboard/account) — the login account, not the shop. */
export default function DashboardAccountSettings() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-h1 mb-1 text-ink">إعدادات الحساب</h1>
      <p className="text-body-sm mb-5 text-ink-muted">بيانات تسجيل الدخول. لتعديل اسم المتجر وصوره ورقم واتساب، استخدم «إعدادات المتجر».</p>
      <AccountSettingsForms />
    </div>
  );
}
