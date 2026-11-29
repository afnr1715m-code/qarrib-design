import type { ProductVariantGroup } from "../../types/domain";

export default function VariantPicker({
  group,
  value,
  onChange,
}: {
  group: ProductVariantGroup;
  value: string | undefined;
  onChange: (option: string) => void;
}) {
  return (
    <div>
      <span className="text-body-sm font-semibold text-ink">{group.label}</span>
      <div className="mt-2 flex flex-wrap gap-2">
        {group.options.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`text-body-sm rounded-full border px-3.5 py-1.5 transition-colors ${
                active ? "border-deep-green bg-light-sage/50 font-semibold text-deep-green" : "border-line text-ink-muted"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
