import { getDb } from './database';
import type { AppNotification } from '../../types/data';

function rowToNotification(row: Record<string, unknown>): AppNotification {
  return {
    id: row.id as string,
    type: row.type as AppNotification['type'],
    title: row.title as string,
    message: row.message as string,
    timestamp: row.timestamp as string,
    read: (row.read as number) === 1,
    actionRoute: (row.actionRoute as string | null) ?? undefined,
    actionParams: row.actionParams
      ? (() => { try { return JSON.parse(row.actionParams as string); } catch { return undefined; } })()
      : undefined,
  };
}

export const notificationsDb = {
  getAll: async (): Promise<AppNotification[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM notifications ORDER BY timestamp DESC'
    );
    return rows.map(rowToNotification);
  },

  getUnread: async (): Promise<AppNotification[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM notifications WHERE read = 0 ORDER BY timestamp DESC'
    );
    return rows.map(rowToNotification);
  },

  markAsRead: async (id: string): Promise<AppNotification> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM notifications WHERE id = ?', id);
    if (!row) throw new Error(`Notification ${id} not found`);
    await db.runAsync('UPDATE notifications SET read = 1 WHERE id = ?', id);
    return rowToNotification({ ...row, read: 1 });
  },

  markAllAsRead: async (): Promise<void> => {
    const db = await getDb();
    await db.runAsync('UPDATE notifications SET read = 1');
  },
};
