import { useParams, useNavigate } from "react-router-dom";
import { useAddressStore } from "../../store/addressStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import AddressForm from "../../components/address/AddressForm";
import NotFoundScreen from "../NotFoundScreen";

export default function AddressFormScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addresses = useAddressStore((s) => s.addresses);
  const addAddress = useAddressStore((s) => s.addAddress);
  const updateAddress = useAddressStore((s) => s.updateAddress);

  const isEdit = Boolean(id);
  const existing = isEdit ? addresses.find((a) => a.id === id) : undefined;

  if (isEdit && !existing) return <NotFoundScreen />;

  return (
    <StackScreen header={<ScreenHeader title={isEdit ? "تعديل العنوان" : "عنوان جديد"} />}>
      <div className="px-5 py-4">
        <AddressForm
          initial={existing}
          onCancel={() => navigate(-1)}
          onSave={(draft) => {
            if (isEdit && existing) {
              updateAddress(existing.id, draft);
            } else {
              addAddress(draft);
            }
            navigate("/account/addresses", { replace: true });
          }}
        />
      </div>
    </StackScreen>
  );
}
