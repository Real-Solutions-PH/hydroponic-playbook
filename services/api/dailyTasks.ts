import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { dailyTasksDb } from '../db/dailyTasks';
import type { DailyTask, TaskStatus } from '../../types/data';
import tasksJson from '../../data/dailyTasks.json';

const typedTasks = tasksJson as DailyTask[];

export const dailyTasksApi = {
  getAll: async (): Promise<DailyTask[]> => {
    if (STORAGE_MODE === 'sqlite') return dailyTasksDb.getAll();
    if (STORAGE_MODE === 'local-json') return typedTasks;
    return apiClient.get<DailyTask[]>('/daily-tasks');
  },

  getBySetup: async (setupId: string): Promise<DailyTask[]> => {
    if (STORAGE_MODE === 'sqlite') return dailyTasksDb.getBySetup(setupId);
    if (STORAGE_MODE === 'local-json') return typedTasks.filter((t) => t.setupId === setupId);
    return apiClient.get<DailyTask[]>(`/daily-tasks?setupId=${setupId}`);
  },

  updateStatus: async (id: string, status: TaskStatus): Promise<DailyTask> => {
    if (STORAGE_MODE === 'sqlite') return dailyTasksDb.updateStatus(id, status);
    if (STORAGE_MODE === 'local-json') {
      const existing = typedTasks.find((t) => t.id === id);
      if (!existing) throw new Error(`Task ${id} not found`);
      return { ...existing, status };
    }
    return apiClient.put<DailyTask>(`/daily-tasks/${id}`, { status });
  },
};
