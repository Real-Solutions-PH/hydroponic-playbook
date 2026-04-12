import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { notificationsDb } from '../db/notifications';
import type { AppNotification } from '../../types/data';
import notificationsJson from '../../data/notifications.json';

const typedNotifications = notificationsJson as AppNotification[];

export const notificationsApi = {
  getAll: async (): Promise<AppNotification[]> => {
    if (STORAGE_MODE === 'sqlite') return notificationsDb.getAll();
    if (STORAGE_MODE === 'local-json') return typedNotifications;
    return apiClient.get<AppNotification[]>('/notifications');
  },

  getUnread: async (): Promise<AppNotification[]> => {
    if (STORAGE_MODE === 'sqlite') return notificationsDb.getUnread();
    if (STORAGE_MODE === 'local-json') return typedNotifications.filter((n) => !n.read);
    return apiClient.get<AppNotification[]>('/notifications?read=false');
  },

  markAsRead: async (id: string): Promise<AppNotification> => {
    if (STORAGE_MODE === 'sqlite') return notificationsDb.markAsRead(id);
    if (STORAGE_MODE === 'local-json') {
      const existing = typedNotifications.find((n) => n.id === id);
      if (!existing) throw new Error(`Notification ${id} not found`);
      return { ...existing, read: true };
    }
    return apiClient.put<AppNotification>(`/notifications/${id}`, { read: true });
  },

  markAllAsRead: async (): Promise<void> => {
    if (STORAGE_MODE === 'sqlite') return notificationsDb.markAllAsRead();
    if (STORAGE_MODE === 'local-json') return;
    await apiClient.put('/notifications/read-all', {});
  },
};
