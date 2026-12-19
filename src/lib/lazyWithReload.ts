import { lazy, type ComponentType } from "react";

const RELOAD_KEY = "qarrib.chunkReloadAt";

/** After a new deploy, a tab that was already open still asks for the old
 * page files, which no longer exist — the page would fail to open (a blank
 * screen) until the visitor refreshed. Reload once to pick up the new
 * version; guarded so a real outage can't cause a reload loop. */
export function reloadForNewVersion(): boolean {
  const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
  if (Date.now() - last < 15000) return false;
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  window.location.reload();
  return true;
}

/** React.lazy that reloads the page once when a split page file fails to load. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- same constraint React.lazy itself uses
export function lazyWithReload<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>) {
  return lazy(() =>
    factory().catch((err) => {
      // Reloading: keep showing the loading placeholder until the page refreshes.
      if (reloadForNewVersion()) return new Promise<{ default: T }>(() => {});
      throw err;
    })
  );
}
