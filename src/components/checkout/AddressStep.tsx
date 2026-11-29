import { useState } from "react";
import { Plus, MapPin, Check } from "lucide-react";
import type { Address } from "../../types/domain";
import { useAddressStore } from "../../store/addressStore";
import AddressForm from "../address/AddressForm";
import Button from "../ui/Button";

export default function AddressStep({
  selectedId,
  onSelect,
  onNext,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNext: () => void;
}) {
  const addresses = useAddressStore((s) => s.addresses);
  const addAddress = useAddressStore((s) => s.addAddress);
  const [addingNew, setAddingNew] = useState(false);

  if (addingNew) {
    return (
      <div className="px-5 py-4">
        <h2 className="text-h2 mb-4 text-ink">عنوان جديد</h2>
        <AddressForm
          onCancel={() => setAddingNew(false)}
          onSave={(draft) => {
            const id = addAddress(draft);
            onSelect(id);
            setAddingNew(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 px-5 py-4">
      <h2 className="text-h2 text-ink">عنوان التوصيل</h2>
      <div className="flex flex-col gap-2.5">
        {addresses.map((addr: Address) => {
          const active = addr.id === selectedId;
          return (
            <button
              key={addr.id}
              type="button"
              onClick={() => onSelect(addr.id)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition-colors ${
                active ? "border-deep-green bg-light-sage/30" : "border-line bg-white"
              }`}
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
                <MapPin size={15} />
              </span>
              <span className="flex-1">
                <span className="text-body-sm block font-semibold text-ink">{addr.label}</span>
                <span className="text-caption block text-ink-muted">
                  {addr.city} · {addr.district} · {addr.street}
                </span>
              </span>
              {active && <Check size={18} className="mt-1 text-deep-green" />}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setAddingNew(true)}
        className="text-body-sm flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line py-3 font-semibold text-deep-green"
      >
        <Plus size={16} /> إضافة عنوان جديد
      </button>

      <Button variant="primary" size="lg" fullWidth disabled={!selectedId} onClick={onNext} className="mt-2">
        التالي
      </Button>
    </div>
  );
}
