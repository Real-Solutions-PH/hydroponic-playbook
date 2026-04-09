import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { DailyTask, TaskStatus } from '../../types/data';
import tasksJson from '../../data/dailyTasks.json';

const typedTasks = tasksJson as DailyTask[];

export const dailyTasksApi = {
  getAll: async (): Promise<DailyTask[]> => {
    if (DEV_MODE) {
      return typedTasks;
    }
    return apiClient.get<DailyTask[]>('/daily-tasks');
  },

  getBySetup: async (setupId: string): Promise<DailyTask[]> => {
    if (DEV_MODE) {
      return typedTasks.filter((t) => t.setupId === setupId);
    }
    return apiClient.get<DailyTask[]>(`/daily-tasks?setupId=${setupId}`);
  },

  updateStatus: async (id: string, status: TaskStatus): Promise<DailyTask> => {
    if (DEV_MODE) {
      const existing = typedTasks.find((t) => t.id === id);
      if (!existing) throw new Error(`Task ${id} not found`);
      return { ...existing, status };
    }
    return apiClient.put<DailyTask>(`/daily-tasks/${id}`, { status });
  },
};
