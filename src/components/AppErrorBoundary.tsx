import { Component, type ReactNode } from "react";
import { RotateCw } from "lucide-react";

/** Last line of defence: if a page still fails to load or render, show a
 * friendly message with a reload button instead of a blank white screen. */
export default class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Page failed to load:", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-[60svh] flex-col items-center justify-center gap-3 px-8 text-center">
        <p className="text-h3 text-ink">تعذّر فتح الصفحة</p>
        <p className="text-body-sm max-w-xs text-ink-muted">ربما تم تحديث الموقع للتو. أعد تحميل الصفحة للمتابعة.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="text-body-sm flex items-center gap-2 rounded-full bg-deep-green px-5 py-2.5 font-semibold text-white"
        >
          <RotateCw size={15} /> إعادة تحميل الصفحة
        </button>
      </div>
    );
  }
}
