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
    <div className="flex h-full flex-col">
      {header}
      <div className="scrollbar-none flex-1 overflow-y-auto">{children}</div>
      {footer && <div className="border-t border-line bg-white p-4 shadow-float">{footer}</div>}
    </div>
  );
}
