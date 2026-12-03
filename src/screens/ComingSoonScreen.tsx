import { Construction } from "lucide-react";
import EmptyState from "../components/ui/EmptyState";

/** Temporary placeholder for routes not yet built in this build phase. */
export default function ComingSoonScreen({ title }: { title: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <EmptyState icon={<Construction size={26} />} title={title} body="هذا القسم قيد الإنشاء حاليًا." />
    </div>
  );
}
