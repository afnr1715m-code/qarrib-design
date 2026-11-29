import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_NOTIFICATIONS, type MockNotification } from "../data/mockSeed";

interface NotificationsState {
  notifications: MockNotification[];
  markRead: (id: string) => void;
  markAllRead: () => void;
  unreadCount: () => number;
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: MOCK_NOTIFICATIONS,
      markRead: (id) =>
        set({ notifications: get().notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }),
      markAllRead: () => set({ notifications: get().notifications.map((n) => ({ ...n, read: true })) }),
      unreadCount: () => get().notifications.filter((n) => !n.read).length,
    }),
    { name: "qarrib.notifications" }
  )
);
