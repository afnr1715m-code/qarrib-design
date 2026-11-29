import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  tone?: "green" | "terracotta" | "sage" | "dark";
  icon?: ReactNode;
}

const TONE: Record<NonNullable<BadgeProps["tone"]>, string> = {
  green: "bg-deep-green text-white",
  terracotta: "bg-terracotta text-white",
  sage: "bg-light-sage text-deep-green-dark",
  dark: "bg-ink/85 text-white",
};

export default function Badge({ children, tone = "green", icon }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold ${TONE[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}
