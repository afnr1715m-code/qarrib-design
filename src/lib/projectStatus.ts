import type { ProjectStatus } from "../types/domain";

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  pending: "قيد المراجعة",
  accepted: "مقبول",
  "needs-info": "يتطلب استكمال البيانات",
  rejected: "مرفوض",
  suspended: "موقوف",
};
