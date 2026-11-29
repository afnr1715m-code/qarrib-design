import type { ProductSpec } from "../../types/domain";

export default function SpecsTable({ specs }: { specs: ProductSpec[] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
      {specs.map((spec) => (
        <div key={spec.label} className="flex items-center justify-between bg-white px-4 py-3">
          <span className="text-body-sm text-ink-muted">{spec.label}</span>
          <span className="text-body-sm font-semibold text-ink">{spec.value}</span>
        </div>
      ))}
    </div>
  );
}
