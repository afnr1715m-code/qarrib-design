import { WifiOff, RotateCw } from "lucide-react";
import Button from "./Button";

/** Shown when a fetch failed: never confused with an empty result. */
export default function ErrorState({
  onRetry,
  title = "تعذّر تحميل البيانات",
  body = "تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.",
}: {
  onRetry: () => void;
  title?: string;
  body?: string;
}) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 px-8 py-14 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-terracotta-soft/40 text-terracotta">
        <WifiOff size={24} />
      </div>
      <p className="text-h3 text-ink">{title}</p>
      <p className="text-body-sm max-w-xs text-ink-muted">{body}</p>
      <Button variant="outline" icon={<RotateCw size={15} />} onClick={onRetry}>
        إعادة المحاولة
      </Button>
    </div>
  );
}
