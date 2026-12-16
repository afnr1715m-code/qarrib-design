import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PageSkeleton } from "../ui/Skeleton";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import useScrollTopOnRouteChange from "../../hooks/useScrollTopOnRouteChange";
import useCatalogStatus from "../../hooks/useCatalogStatus";

export default function PublicLayout() {
  useScrollTopOnRouteChange();
  // The footer waits for the first catalog load: rendered earlier, it sits
  // right under the loading placeholders and then jumps down when the real
  // content arrives (that jump was most of the pages' layout shift / CLS).
  const { ready, failed } = useCatalogStatus();
  return (
    <div className="flex min-h-svh flex-col bg-warm-cream">
      <SiteHeader />
      <main className="flex-1">
        {/* Keeps the header/footer on screen while a split page loads. */}
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      {(ready || failed) && <SiteFooter />}
    </div>
  );
}
