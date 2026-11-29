import { ChevronLeft } from "lucide-react";

export default function SectionHeader({
  title,
  subtitle,
  onSeeAll,
}: {
  title: string;
  subtitle?: string;
  onSeeAll?: () => void;
}) {
  return (
    <div className="flex items-end justify-between px-5">
      <div>
        <h2 className="text-h2 text-ink">{title}</h2>
        {subtitle && <p className="text-body-sm mt-0.5 text-ink-muted">{subtitle}</p>}
      </div>
      {onSeeAll && (
        <button
          type="button"
          onClick={onSeeAll}
          className="flex items-center gap-0.5 text-body-sm font-semibold text-deep-green"
        >
          عرض الكل
          <ChevronLeft size={16} strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
