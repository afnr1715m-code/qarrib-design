import { useNavigate } from "react-router-dom";
import { MapPin, Plus, Pencil, Trash2, Check } from "lucide-react";
import { useAddressStore } from "../../store/addressStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";

export default function AddressListScreen() {
  const navigate = useNavigate();
  const addresses = useAddressStore((s) => s.addresses);
  const removeAddress = useAddressStore((s) => s.removeAddress);
  const setDefault = useAddressStore((s) => s.setDefault);

  return (
    <StackScreen
      header={<ScreenHeader title="العناوين" />}
      footer={
        <Button variant="primary" size="lg" fullWidth icon={<Plus size={16} />} onClick={() => navigate("/account/addresses/new")}>
          إضافة عنوان جديد
        </Button>
      }
    >
      <div className="flex flex-col gap-3 px-5 py-4">
        {addresses.length === 0 ? (
          <EmptyState icon={<MapPin size={26} />} title="لا توجد عناوين محفوظة" body="أضيفي عنوانًا لتسهيل عملية التوصيل." />
        ) : (
          addresses.map((addr) => (
            <div key={addr.id} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
                  <MapPin size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-body-sm font-semibold text-ink">{addr.label}</p>
                    {addr.isDefault && (
                      <span className="text-caption flex items-center gap-0.5 rounded-full bg-light-sage/60 px-2 py-0.5 font-semibold text-deep-green">
                        <Check size={11} /> افتراضي
                      </span>
                    )}
                  </div>
                  <p className="text-caption text-ink-muted">
                    {addr.city} · {addr.district} · {addr.street}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-line pt-2.5">
                {!addr.isDefault && (
                  <button type="button" onClick={() => setDefault(addr.id)} className="text-caption font-semibold text-deep-green">
                    تعيين كافتراضي
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate(`/account/addresses/${addr.id}/edit`)}
                  className="text-caption ms-auto flex items-center gap-1 font-semibold text-ink-muted"
                >
                  <Pencil size={12} /> تعديل
                </button>
                <button
                  type="button"
                  onClick={() => removeAddress(addr.id)}
                  className="text-caption flex items-center gap-1 font-semibold text-terracotta"
                >
                  <Trash2 size={12} /> حذف
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </StackScreen>
  );
}
