import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { AppNotification } from '../../types/data';
import notificationsJson from '../../data/notifications.json';

const typedNotifications = notificationsJson as AppNotification[];

export const notificationsApi = {
  getAll: async (): Promise<AppNotification[]> => {
    if (DEV_MODE) {
      return typedNotifications;
    }
    return apiClient.get<AppNotification[]>('/notifications');
  },

  getUnread: async (): Promise<AppNotification[]> => {
    if (DEV_MODE) {
      return typedNotifications.filter((n) => !n.read);
    }
    return apiClient.get<AppNotification[]>('/notifications?read=false');
  },

  markAsRead: async (id: string): Promise<AppNotification> => {
    if (DEV_MODE) {
      const existing = typedNotifications.find((n) => n.id === id);
      if (!existing) throw new Error(`Notification ${id} not found`);
      return { ...existing, read: true };
    }
    return apiClient.put<AppNotification>(`/notifications/${id}`, { read: true });
  },

  markAllAsRead: async (): Promise<void> => {
    if (DEV_MODE) {
      return;
    }
    await apiClient.put('/notifications/read-all', {});
  },
};
