import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  badge?: boolean;
  variant?: "filled" | "ghost";
}

export default function IconButton({ icon, badge, variant = "filled", className = "", ...props }: IconButtonProps) {
  return (
    <button
      className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
        variant === "filled" ? "bg-white shadow-card text-ink hover:bg-warm-beige/60" : "text-ink hover:bg-warm-beige/60"
      } ${className}`}
      {...props}
    >
      {icon}
      {badge && (
        <span className="absolute left-2 top-2 h-2 w-2 rounded-full bg-terracotta ring-2 ring-white" />
      )}
    </button>
  );
}
