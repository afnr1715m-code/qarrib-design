import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function BackLink({ className = "mb-4" }: { className?: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className={`text-body-sm flex items-center gap-1.5 font-semibold text-ink ${className}`}
    >
      <ArrowRight size={18} /> رجوع
    </button>
  );
}
