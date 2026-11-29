import { Bell, CheckCheck } from "lucide-react";
import { useNotificationsStore } from "../../store/notificationsStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import EmptyState from "../../components/ui/EmptyState";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "long" });
}

export default function NotificationsScreen() {
  const notifications = useNotificationsStore((s) => s.notifications);
  const markRead = useNotificationsStore((s) => s.markRead);
  const markAllRead = useNotificationsStore((s) => s.markAllRead);

  return (
    <StackScreen
      header={
        <ScreenHeader
          title="الإشعارات"
          action={
            notifications.some((n) => !n.read) && (
              <button type="button" onClick={markAllRead} aria-label="تعليم الكل كمقروء">
                <CheckCheck size={18} className="text-deep-green" />
              </button>
            )
          }
        />
      }
    >
      <div className="flex flex-col gap-2.5 px-5 py-4">
        {notifications.length === 0 ? (
          <EmptyState icon={<Bell size={26} />} title="لا توجد إشعارات" />
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markRead(n.id)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition-colors ${
                n.read ? "border-line bg-white" : "border-primary-green/40 bg-light-sage/25"
              }`}
            >
              <span className="relative mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
                <Bell size={14} />
                {!n.read && <span className="absolute -end-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-terracotta" />}
              </span>
              <div className="flex-1">
                <p className="text-body-sm font-semibold text-ink">{n.title}</p>
                <p className="text-caption mt-0.5 text-ink-muted">{n.body}</p>
                <p className="text-caption mt-1 text-ink-muted/70">{formatDate(n.date)}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </StackScreen>
  );
}
