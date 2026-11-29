import { useState } from "react";
import type { Address } from "../../types/domain";
import { MOCK_CITIES } from "../../data/mockSeed";
import MockMapPicker from "./MockMapPicker";
import Button from "../ui/Button";

type Draft = Omit<Address, "id">;

const DEFAULT_DRAFT: Draft = {
  label: "المنزل",
  city: MOCK_CITIES[0],
  district: "",
  street: "",
  buildingNo: "",
  additionalDirections: "",
  lat: 24.7136,
  lng: 46.6753,
};

export default function AddressForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Draft;
  onSave: (draft: Draft) => void;
  onCancel?: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(initial ?? DEFAULT_DRAFT);

  const canSave = draft.label.trim() && draft.district.trim() && draft.street.trim();

  return (
    <div className="flex flex-col gap-4">
      <MockMapPicker lat={draft.lat} lng={draft.lng} onChange={(lat, lng) => setDraft((d) => ({ ...d, lat, lng }))} />

      <label className="block">
        <span className="text-body-sm font-semibold text-ink">اسم العنوان</span>
        <input
          value={draft.label}
          onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
          placeholder="المنزل، العمل..."
          className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
        />
      </label>

      <label className="block">
        <span className="text-body-sm font-semibold text-ink">المدينة</span>
        <select
          value={draft.city}
          onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))}
          className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
        >
          {MOCK_CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">الحي</span>
          <input
            value={draft.district}
            onChange={(e) => setDraft((d) => ({ ...d, district: e.target.value }))}
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
          />
        </label>
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">رقم المبنى</span>
          <input
            value={draft.buildingNo}
            onChange={(e) => setDraft((d) => ({ ...d, buildingNo: e.target.value }))}
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-body-sm font-semibold text-ink">الشارع</span>
        <input
          value={draft.street}
          onChange={(e) => setDraft((d) => ({ ...d, street: e.target.value }))}
          className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
        />
      </label>

      <label className="block">
        <span className="text-body-sm font-semibold text-ink">تفاصيل إضافية (اختياري)</span>
        <textarea
          value={draft.additionalDirections}
          onChange={(e) => setDraft((d) => ({ ...d, additionalDirections: e.target.value }))}
          rows={2}
          className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
        />
      </label>

      <div className="flex gap-2">
        {onCancel && (
          <Button variant="outline" fullWidth onClick={onCancel}>
            إلغاء
          </Button>
        )}
        <Button variant="primary" fullWidth disabled={!canSave} onClick={() => onSave(draft)}>
          حفظ العنوان
        </Button>
      </div>
    </div>
  );
}
