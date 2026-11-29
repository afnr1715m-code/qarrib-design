import Button from "../ui/Button";
import QuantityStepper from "../ui/QuantityStepper";

export default function ProductCartBar({
  price,
  quantity,
  onQuantityChange,
  onAdd,
  added,
}: {
  price: number;
  quantity: number;
  onQuantityChange: (q: number) => void;
  onAdd: () => void;
  added: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <QuantityStepper quantity={quantity} onChange={onQuantityChange} />
      <Button variant="primary" size="lg" fullWidth onClick={onAdd} disabled={added}>
        {added ? "تمت الإضافة ✓" : `أضف للسلة — ${price * quantity} ر.س`}
      </Button>
    </div>
  );
}
