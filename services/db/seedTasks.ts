import { getDb } from './database';
import type { SeedTask, TaskStatus } from '../../types/data';

function rowToTask(row: Record<string, unknown>): SeedTask {
  return {
    id: row.id as string,
    seedBatchId: row.seedBatchId as string,
    seedBatchName: row.seedBatchName as string,
    cropId: row.cropId as string,
    task: row.task as string,
    taskType: row.taskType as SeedTask['taskType'],
    dueDate: row.dueDate as string,
    status: row.status as TaskStatus,
    estimatedMinutes: row.estimatedMinutes as number,
  };
}

export const seedTasksDb = {
  getAll: async (): Promise<SeedTask[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM seed_tasks ORDER BY dueDate ASC'
    );
    return rows.map(rowToTask);
  },

  getByBatch: async (seedBatchId: string): Promise<SeedTask[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM seed_tasks WHERE seedBatchId = ? ORDER BY dueDate ASC',
      seedBatchId
    );
    return rows.map(rowToTask);
  },

  getTodayAndOverdue: async (): Promise<SeedTask[]> => {
    const db = await getDb();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      "SELECT * FROM seed_tasks WHERE dueDate <= date('now') AND status = 'pending' ORDER BY dueDate ASC"
    );
    return rows.map(rowToTask);
  },

  createBulk: async (tasks: Omit<SeedTask, 'id'>[]): Promise<SeedTask[]> => {
    const db = await getDb();
    const created: SeedTask[] = [];
    for (const task of tasks) {
      const id = crypto.randomUUID();
      await db.runAsync(
        `INSERT INTO seed_tasks (id, seedBatchId, seedBatchName, cropId, task, taskType, dueDate, status, estimatedMinutes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id, task.seedBatchId, task.seedBatchName, task.cropId, task.task,
        task.taskType, task.dueDate, task.status, task.estimatedMinutes
      );
      created.push({ ...task, id });
    }
    return created;
  },

  updateStatus: async (id: string, status: TaskStatus): Promise<SeedTask> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM seed_tasks WHERE id = ?', id
    );
    if (!row) throw new Error(`Seed task ${id} not found`);
    await db.runAsync('UPDATE seed_tasks SET status = ? WHERE id = ?', status, id);
    return rowToTask({ ...row, status });
  },

  deleteByBatch: async (seedBatchId: string): Promise<void> => {
    const db = await getDb();
    await db.runAsync('DELETE FROM seed_tasks WHERE seedBatchId = ?', seedBatchId);
  },
};
