import type { Category } from "../../types/domain";

export default function CategoryTile({
  category,
  active,
  onClick,
}: {
  category: Category;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="flex w-16 shrink-0 flex-col items-center gap-1.5">
      <span
        className={`flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl ring-2 transition-colors ${
          active ? "ring-deep-green" : "ring-transparent"
        }`}
      >
        <img src={category.image} alt="" className="h-full w-full object-cover" loading="lazy" />
      </span>
      <span className={`text-caption text-center leading-tight ${active ? "font-bold text-deep-green" : "text-ink-muted"}`}>
        {category.label}
      </span>
    </button>
  );
}
