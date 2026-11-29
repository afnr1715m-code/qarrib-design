import { ChevronDown, Bell } from "lucide-react";
import IconButton from "../ui/IconButton";
import HorizontalLogo from "../HorizontalLogo";

export default function TopBar({ city = "الرياض" }: { city?: string }) {
  return (
    <div className="flex items-center justify-between px-5 pt-4">
      <div className="flex items-center gap-3">
        <HorizontalLogo />
        <span className="h-6 w-px bg-line" />
        <button type="button" className="flex items-center gap-1 text-start">
          <span className="flex flex-col leading-tight">
            <span className="text-caption text-ink-muted">التوصيل إلى</span>
            <span className="text-body-sm font-bold text-ink">{city}</span>
          </span>
          <ChevronDown size={16} strokeWidth={2} className="text-ink-muted" />
        </button>
      </div>

      <IconButton icon={<Bell size={19} strokeWidth={1.75} />} badge aria-label="الإشعارات" />
    </div>
  );
}
