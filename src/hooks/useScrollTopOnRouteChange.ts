import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "qarrib.scrollPositions";

function readPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** Scrolls to the top when opening a new page, but when coming *back*
 * (browser Back/Forward) restores where the visitor was — e.g. returning
 * from a product to the same spot in the search results. Changes that only
 * touch the query string (filter taps) never jump the page. */
export default function useScrollTopOnRouteChange() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  // Remember this entry's scroll position as the visitor scrolls.
  useEffect(() => {
    const key = location.key;
    let frame = 0;
    function save() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const positions = readPositions();
        positions[key] = window.scrollY;
        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
        } catch {
          /* storage full or blocked — restoring is best-effort */
        }
      });
    }
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", save);
    };
  }, [location.key]);

  useLayoutEffect(() => {
    if (navigationType !== "POP") {
      window.scrollTo({ top: 0 });
      return;
    }
    const target = readPositions()[location.key];
    if (!target) return;
    // The page may still be rendering its list; retry briefly until it's tall enough.
    let tries = 0;
    let frame = 0;
    function attempt() {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll >= target || tries++ > 30) {
        window.scrollTo({ top: Math.min(target, Math.max(maxScroll, 0)) });
        return;
      }
      frame = requestAnimationFrame(attempt);
    }
    attempt();
    return () => cancelAnimationFrame(frame);
    // Only the pathname decides top-vs-restore; query-only changes keep position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);
}
