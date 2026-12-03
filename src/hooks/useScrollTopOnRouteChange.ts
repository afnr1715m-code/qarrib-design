import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scrolls the window to the top on every route change — now a normal
 * scrolling website, not a bounded "phone frame" with its own scroll
 * container. */
export default function useScrollTopOnRouteChange() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
}
