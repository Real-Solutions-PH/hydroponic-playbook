import { getDb } from './database';
import type { DailyTask, TaskStatus } from '../../types/data';

function rowToTask(row: Record<string, unknown>): DailyTask {
  return {
    id: row.id as string,
    setupId: row.setupId as string,
    setupName: row.setupName as string,
    task: row.task as string,
    category: row.category as string,
    status: row.status as TaskStatus,
    dueTime: row.dueTime as string,
    estimatedMinutes: row.estimatedMinutes as number,
  };
}

export const dailyTasksDb = {
  getAll: async (): Promise<DailyTask[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>('SELECT * FROM daily_tasks ORDER BY dueTime');
    return rows.map(rowToTask);
  },

  getBySetup: async (setupId: string): Promise<DailyTask[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM daily_tasks WHERE setupId = ? ORDER BY dueTime',
      setupId
    );
    return rows.map(rowToTask);
  },

  updateStatus: async (id: string, status: TaskStatus): Promise<DailyTask> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM daily_tasks WHERE id = ?', id);
    if (!row) throw new Error(`Task ${id} not found`);
    await db.runAsync('UPDATE daily_tasks SET status = ? WHERE id = ?', status, id);
    return rowToTask({ ...row, status });
  },
};
