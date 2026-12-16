import type { Category } from "../../types/domain";

export default function CategoryTile({
  category,
  active,
  onClick,
  fillOnDesktop = false,
}: {
  category: Category;
  active?: boolean;
  onClick?: () => void;
  /** Desktop only (≥1024px): the tile fills its grid cell and the image grows
   * proportionally. Below 1024px it is exactly the original 64px tile. */
  fillOnDesktop?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-16 shrink-0 flex-col items-center gap-1.5 ${fillOnDesktop ? "lg:w-full lg:gap-2.5" : ""}`}
    >
      <span
        className={`flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl ring-2 transition-colors ${
          active ? "ring-deep-green" : "ring-transparent"
        } ${fillOnDesktop ? "lg:aspect-square lg:h-auto lg:w-full lg:max-w-40 lg:rounded-3xl" : ""}`}
      >
        <img
          src={category.image}
          alt={category.label}
          width={64}
          height={64}
          className={`h-full w-full object-cover ${fillOnDesktop ? "lg:transition-transform lg:duration-300 lg:hover:scale-105" : ""}`}
          loading="lazy"
        />
      </span>
      <span
        className={`text-caption text-center leading-tight ${active ? "font-bold text-deep-green" : "text-ink-muted"} ${
          fillOnDesktop ? "lg:text-[0.8125rem]! lg:font-semibold! lg:text-ink" : ""
        }`}
      >
        {category.label}
      </span>
    </button>
  );
}
