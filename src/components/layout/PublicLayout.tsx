import { Outlet } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import useScrollTopOnRouteChange from "../../hooks/useScrollTopOnRouteChange";

export default function PublicLayout() {
  useScrollTopOnRouteChange();
  return (
    <div className="flex min-h-svh flex-col bg-warm-cream">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
