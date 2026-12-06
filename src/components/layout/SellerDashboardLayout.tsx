import { Home, Package, Store, BarChart3, Flag } from "lucide-react";
import DashboardShell from "./DashboardShell";
import { useAuthStore } from "../../store/authStore";

const NAV_ITEMS = [
  { to: "/dashboard", label: "الرئيسية", icon: Home, end: true },
  { to: "/dashboard/products", label: "المنتجات", icon: Package },
  { to: "/dashboard/shop", label: "إعدادات المتجر", icon: Store },
  { to: "/dashboard/stats", label: "الإحصائيات", icon: BarChart3 },
  { to: "/report", label: "الإبلاغ عن مشكلة", icon: Flag },
];

export default function SellerDashboardLayout() {
  const role = useAuthStore((s) => s.role);
  return (
    <DashboardShell
      navItems={NAV_ITEMS}
      roleOk={role === "seller"}
      guardTitle="سجّلي دخولك كصاحبة مشروع"
      guardBody="هذه اللوحة مخصصة لأصحاب المشاريع المسجّلين في قَرِّب لإدارة متاجرهم."
    />
  );
}
