import { LayoutDashboard, FolderKanban, Tags, MapPin, Image, Star, Flag, Settings } from "lucide-react";
import DashboardShell from "./DashboardShell";
import { useAuthStore } from "../../store/authStore";
import { PageSkeleton } from "../ui/Skeleton";
import useSeo from "../../hooks/useSeo";

const NAV_ITEMS = [
  { to: "/admin", label: "الرئيسية", icon: LayoutDashboard, end: true },
  { to: "/admin/projects", label: "المشاريع", icon: FolderKanban },
  { to: "/admin/categories", label: "التصنيفات", icon: Tags },
  { to: "/admin/cities", label: "المدن", icon: MapPin },
  { to: "/admin/banners", label: "البنرات", icon: Image },
  { to: "/admin/featured", label: "المميزة", icon: Star },
  { to: "/admin/reports", label: "البلاغات", icon: Flag },
  { to: "/admin/settings", label: "الإعدادات", icon: Settings },
];

export default function AdminLayout() {
  useSeo({ title: "لوحة الإدارة", noindex: true });
  const role = useAuthStore((s) => s.role);
  const loading = useAuthStore((s) => s.loading);
  if (loading) return <PageSkeleton />;
  return (
    <DashboardShell
      navItems={NAV_ITEMS}
      roleOk={role === "admin"}
      guardTitle="سجّل دخولك كمشرف"
      guardBody="هذه اللوحة مخصصة لفريق إدارة منصة قَرِّب."
    />
  );
}
