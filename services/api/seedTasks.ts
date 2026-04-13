import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { seedTasksDb } from '../db/seedTasks';
import type { SeedTask, TaskStatus } from '../../types/data';

const localTasks: SeedTask[] = [];

export const seedTasksApi = {
  getAll: async (): Promise<SeedTask[]> => {
    if (STORAGE_MODE === 'sqlite') return seedTasksDb.getAll();
    if (STORAGE_MODE === 'local-json') return [...localTasks];
    return apiClient.get<SeedTask[]>('/seed-tasks');
  },

  getByBatch: async (seedBatchId: string): Promise<SeedTask[]> => {
    if (STORAGE_MODE === 'sqlite') return seedTasksDb.getByBatch(seedBatchId);
    if (STORAGE_MODE === 'local-json') return localTasks.filter((t) => t.seedBatchId === seedBatchId);
    return apiClient.get<SeedTask[]>(`/seed-tasks?seedBatchId=${seedBatchId}`);
  },

  getTodayAndOverdue: async (): Promise<SeedTask[]> => {
    if (STORAGE_MODE === 'sqlite') return seedTasksDb.getTodayAndOverdue();
    if (STORAGE_MODE === 'local-json') {
      const today = new Date().toISOString().split('T')[0];
      return localTasks.filter((t) => t.dueDate <= today && t.status === 'pending');
    }
    return apiClient.get<SeedTask[]>('/seed-tasks/today');
  },

  createBulk: async (tasks: Omit<SeedTask, 'id'>[]): Promise<SeedTask[]> => {
    if (STORAGE_MODE === 'sqlite') return seedTasksDb.createBulk(tasks);
    if (STORAGE_MODE === 'local-json') {
      const created = tasks.map((t) => ({ ...t, id: `stask-${Date.now()}-${Math.random()}` }));
      localTasks.push(...created);
      return created;
    }
    return apiClient.post<SeedTask[]>('/seed-tasks/bulk', tasks);
  },

  updateStatus: async (id: string, status: TaskStatus): Promise<SeedTask> => {
    if (STORAGE_MODE === 'sqlite') return seedTasksDb.updateStatus(id, status);
    if (STORAGE_MODE === 'local-json') {
      const task = localTasks.find((t) => t.id === id);
      if (!task) throw new Error(`Seed task ${id} not found`);
      task.status = status;
      return { ...task };
    }
    return apiClient.put<SeedTask>(`/seed-tasks/${id}`, { status });
  },
};
