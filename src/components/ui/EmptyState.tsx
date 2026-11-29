import type { ReactNode } from "react";

export default function EmptyState({
  icon,
  title,
  body,
}: {
  icon: ReactNode;
  title: string;
  body?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-8 py-14 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
        {icon}
      </div>
      <p className="text-h3 text-ink">{title}</p>
      {body && <p className="text-body-sm max-w-xs text-ink-muted">{body}</p>}
    </div>
  );
}
