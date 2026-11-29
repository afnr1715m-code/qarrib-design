import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

export default function SearchBar({ placeholder = "ابحث عن منتج أو متجر منزلي" }: { placeholder?: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate("/explore")}
      className="flex h-12 w-full items-center gap-2.5 rounded-full border border-line bg-white px-4 text-start text-ink-muted shadow-card transition-colors hover:border-primary-green"
    >
      <Search size={18} strokeWidth={1.75} className="shrink-0 text-ink-muted" />
      <span className="text-body truncate">{placeholder}</span>
    </button>
  );
}
