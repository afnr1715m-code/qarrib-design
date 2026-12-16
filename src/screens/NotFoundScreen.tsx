import { useNavigate } from "react-router-dom";
import { MapPinOff } from "lucide-react";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import useSeo from "../hooks/useSeo";

export default function NotFoundScreen() {
  useSeo({ title: "الصفحة غير موجودة", noindex: true });
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6">
      <EmptyState icon={<MapPinOff size={26} />} title="الصفحة غير موجودة" body="الرابط الذي فتحته غير صحيح أو لم يعد متاحًا." />
      <Button variant="primary" onClick={() => navigate("/")}>
        الرجوع للرئيسية
      </Button>
    </div>
  );
}
