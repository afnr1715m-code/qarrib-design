import { Home, Package, Store, BarChart3, Star, Flag, UserCog } from "lucide-react";
import DashboardShell from "./DashboardShell";
import { useAuthStore } from "../../store/authStore";
import { PageSkeleton } from "../ui/Skeleton";
import useSeo from "../../hooks/useSeo";

const NAV_ITEMS = [
  { to: "/dashboard", label: "الرئيسية", icon: Home, end: true },
  { to: "/dashboard/products", label: "المنتجات", icon: Package },
  { to: "/dashboard/reviews", label: "التقييمات", icon: Star },
  { to: "/dashboard/shop", label: "إعدادات المتجر", icon: Store },
  { to: "/dashboard/stats", label: "الإحصائيات", icon: BarChart3 },
  { to: "/dashboard/account", label: "إعدادات الحساب", icon: UserCog },
  { to: "/report", label: "الإبلاغ عن مشكلة", icon: Flag },
];

export default function SellerDashboardLayout() {
  useSeo({ title: "لوحة تحكم المتجر", noindex: true });
  const role = useAuthStore((s) => s.role);
  const loading = useAuthStore((s) => s.loading);
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  if (loading) return <PageSkeleton />;

  // A seller profile can exist without a project row if registration was
  // interrupted after account creation but before the project insert (e.g. a
  // closed tab or a network hiccup) — otherwise every dashboard page below
  // silently renders nothing (`project` resolves to undefined), with no clue
  // to the user about why. Surface it explicitly instead.
  if (role === "seller" && !currentProjectId) {
    return (
      <DashboardShell
        navItems={NAV_ITEMS}
        roleOk={false}
        guardTitle="لم يتم العثور على مشروعك"
        guardBody="حسابك مسجّل كصاحب مشروع، لكن لا يوجد مشروع مرتبط به. تواصل مع فريق الدعم لمساعدتك."
      />
    );
  }

  return (
    <DashboardShell
      navItems={NAV_ITEMS}
      roleOk={role === "seller"}
      guardTitle="سجّل دخولك كصاحب مشروع"
      guardBody="هذه اللوحة مخصصة لأصحاب المشاريع المسجّلين في قَرِّب لإدارة متاجرهم."
    />
  );
}
