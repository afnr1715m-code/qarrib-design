export default function InitialsAvatar({ name, className = "" }: { name: string; className?: string }) {
  const initial = name.trim().charAt(0) || "؟";
  return (
    <span
      className={`flex items-center justify-center bg-deep-green font-ar font-extrabold text-white ${className}`}
      aria-hidden
    >
      {initial}
    </span>
  );
}
