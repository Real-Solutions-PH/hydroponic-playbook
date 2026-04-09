import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { Setup } from '../../types/data';
import setupsJson from '../../data/setups.json';

const typedSetups = setupsJson as Setup[];

export const setupsApi = {
  getAll: async (): Promise<Setup[]> => {
    if (DEV_MODE) {
      return typedSetups;
    }
    return apiClient.get<Setup[]>('/setups');
  },

  getActive: async (): Promise<Setup[]> => {
    if (DEV_MODE) {
      return typedSetups.filter((s) => s.status === 'active');
    }
    return apiClient.get<Setup[]>('/setups?status=active');
  },

  getById: async (id: string): Promise<Setup | undefined> => {
    if (DEV_MODE) {
      return typedSetups.find((s) => s.id === id);
    }
    return apiClient.get<Setup>(`/setups/${id}`);
  },

  create: async (data: Omit<Setup, 'id'>): Promise<Setup> => {
    if (DEV_MODE) {
      const newSetup: Setup = { ...data, id: `setup-${Date.now()}` };
      return newSetup;
    }
    return apiClient.post<Setup>('/setups', data);
  },

  update: async (id: string, data: Partial<Setup>): Promise<Setup> => {
    if (DEV_MODE) {
      const existing = typedSetups.find((s) => s.id === id);
      if (!existing) throw new Error(`Setup ${id} not found`);
      return { ...existing, ...data };
    }
    return apiClient.put<Setup>(`/setups/${id}`, data);
  },

  archive: async (id: string): Promise<Setup> => {
    if (DEV_MODE) {
      const existing = typedSetups.find((s) => s.id === id);
      if (!existing) throw new Error(`Setup ${id} not found`);
      return { ...existing, status: 'archived' };
    }
    return apiClient.put<Setup>(`/setups/${id}`, { status: 'archived' });
  },
};
