import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { setupsDb } from '../db/setups';
import type { Setup } from '../../types/data';
import setupsJson from '../../data/setups.json';

const typedSetups = setupsJson as Setup[];

export const setupsApi = {
  getAll: async (): Promise<Setup[]> => {
    if (STORAGE_MODE === 'sqlite') return setupsDb.getAll();
    if (STORAGE_MODE === 'local-json') return typedSetups;
    return apiClient.get<Setup[]>('/setups');
  },

  getActive: async (): Promise<Setup[]> => {
    if (STORAGE_MODE === 'sqlite') return setupsDb.getActive();
    if (STORAGE_MODE === 'local-json') return typedSetups.filter((s) => s.status === 'active');
    return apiClient.get<Setup[]>('/setups?status=active');
  },

  getById: async (id: string): Promise<Setup | undefined> => {
    if (STORAGE_MODE === 'sqlite') return setupsDb.getById(id);
    if (STORAGE_MODE === 'local-json') return typedSetups.find((s) => s.id === id);
    return apiClient.get<Setup>(`/setups/${id}`);
  },

  create: async (data: Omit<Setup, 'id'>): Promise<Setup> => {
    if (STORAGE_MODE === 'sqlite') return setupsDb.create(data);
    if (STORAGE_MODE === 'local-json') {
      const newSetup: Setup = { ...data, id: `setup-${Date.now()}` };
      typedSetups.push(newSetup);
      return newSetup;
    }
    return apiClient.post<Setup>('/setups', data);
  },

  update: async (id: string, data: Partial<Setup>): Promise<Setup> => {
    if (STORAGE_MODE === 'sqlite') return setupsDb.update(id, data);
    if (STORAGE_MODE === 'local-json') {
      const index = typedSetups.findIndex((s) => s.id === id);
      if (index === -1) throw new Error(`Setup ${id} not found`);
      const updated = { ...typedSetups[index], ...data };
      typedSetups[index] = updated;
      return updated;
    }
    return apiClient.put<Setup>(`/setups/${id}`, data);
  },

  archive: async (id: string): Promise<Setup> => {
    if (STORAGE_MODE === 'sqlite') return setupsDb.archive(id);
    if (STORAGE_MODE === 'local-json') {
      const index = typedSetups.findIndex((s) => s.id === id);
      if (index === -1) throw new Error(`Setup ${id} not found`);
      typedSetups[index].status = 'archived';
      return typedSetups[index];
    }
    return apiClient.put<Setup>(`/setups/${id}`, { status: 'archived' });
  },
};
