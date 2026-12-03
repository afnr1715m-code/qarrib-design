import type { ReactNode } from "react";

export default function StackScreen({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col">
      {header}
      <div className="flex-1">{children}</div>
      {footer && <div className="sticky bottom-0 border-t border-line bg-white p-4 shadow-float">{footer}</div>}
    </div>
  );
}
