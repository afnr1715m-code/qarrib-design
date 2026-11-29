export interface PillTabOption<T extends string> {
  value: T;
  label: string;
}

export default function PillTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: PillTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="scrollbar-none flex gap-2 overflow-x-auto">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`text-body-sm shrink-0 rounded-full border px-4 py-1.5 transition-colors ${
              active ? "border-deep-green bg-deep-green text-white font-semibold" : "border-line text-ink-muted"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
