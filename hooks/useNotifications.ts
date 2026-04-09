import { useState, useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { notificationsApi } from '../services/api';
import type { AppNotification } from '../types/data';

export function useNotifications() {
  const fetcher = useCallback(() => notificationsApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<AppNotification[]>(fetcher);

  const [localReadIds, setLocalReadIds] = useState<Set<string>>(new Set());

  const notifications = useMemo(() => {
    if (!data) return [];
    return data.map((n) => ({
      ...n,
      read: n.read || localReadIds.has(n.id),
    }));
  }, [data, localReadIds]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const markAsRead = useCallback((id: string) => {
    setLocalReadIds((prev) => new Set(prev).add(id));
  }, []);

  const markAllAsRead = useCallback(() => {
    if (data) {
      setLocalReadIds(new Set(data.map((n) => n.id)));
    }
  }, [data]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    loading,
    error,
    refetch,
  };
}
