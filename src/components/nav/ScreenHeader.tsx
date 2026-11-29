import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export default function ScreenHeader({
  title,
  action,
  onBack,
}: {
  title: string;
  action?: ReactNode;
  onBack?: () => void;
}) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-warm-cream/95 px-3 py-3 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => (onBack ? onBack() : navigate(-1))}
        aria-label="رجوع"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-card"
      >
        <ArrowRight size={18} strokeWidth={2} />
      </button>
      <h1 className="text-h3 flex-1 truncate text-center text-ink">{title}</h1>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center">{action}</div>
    </header>
  );
}
