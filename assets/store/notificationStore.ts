// assets/store/notificationStore.ts
import { create } from "zustand";
import { NotificationApi } from "../../api/apis";
import api from "../../api/axiosInstance";

export type NotificationItem = {
  _id: string;
  title: string;
  body: string;
  type: "order" | "promo" | "general" | "user"; // 👈 "user" add kiya (backend enum se match)
  data?: Record<string, any>;
  isRead: boolean;
  status: string;
  createdAt: string;
};

type NotificationState = {
  notifications: NotificationItem[];
  unreadCount: number;
  loading: boolean;

  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  removeNotification: (id: string) => Promise<void>;
};

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,

  fetchNotifications: async () => {
    try {
      set({ loading: true });
      const res = await api.get(NotificationApi.getNotifications);

      const list: NotificationItem[] = res.data;
      set({
        notifications: list,
        unreadCount: list.filter((n) => !n.isRead).length,
      });
    } catch (error: any) {
      console.log(
        "fetchNotifications error:",
        error.response?.data || error.message,
      );
    } finally {
      set({ loading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const res = await api.get(NotificationApi.getUnreadCount);
      set({ unreadCount: res.data.count });
    } catch (error: any) {
      console.log(
        "fetchUnreadCount error:",
        error.response?.data || error.message,
      );
    }
  },

  markAsRead: async (id: string) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n,
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));

    try {
      await api.patch(NotificationApi.markAsRead(id));
    } catch (error: any) {
      console.log("markAsRead error:", error.response?.data || error.message);
    }
  },

  markAllAsRead: async () => {
    const unread = get().notifications.filter((n) => !n.isRead);
    if (!unread.length) return;

    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));

    try {
      await Promise.all(
        unread.map((n) => api.patch(NotificationApi.markAsRead(n._id))),
      );
    } catch (error: any) {
      console.log(
        "markAllAsRead error:",
        error.response?.data || error.message,
      );
    }
  },

  removeNotification: async (id: string) => {
    const prevList = get().notifications;
    const removedItem = prevList.find((n) => n._id === id);

    set((state) => ({
      notifications: state.notifications.filter((n) => n._id !== id),
      unreadCount:
        removedItem && !removedItem.isRead
          ? Math.max(0, state.unreadCount - 1)
          : state.unreadCount,
    }));

    try {
      await api.delete(NotificationApi.deleteNotification(id));
    } catch (error: any) {
      console.log(
        "removeNotification error:",
        error.response?.data || error.message,
      );
      set({ notifications: prevList }); // rollback on failure
    }
  },
}));
