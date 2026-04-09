import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { PlantBatch } from '../../types/data';
import batchesJson from '../../data/plantBatches.json';

const typedBatches = batchesJson as PlantBatch[];

export const plantBatchesApi = {
  getAll: async (): Promise<PlantBatch[]> => {
    if (DEV_MODE) {
      return typedBatches;
    }
    return apiClient.get<PlantBatch[]>('/plant-batches');
  },

  getActive: async (): Promise<PlantBatch[]> => {
    if (DEV_MODE) {
      return typedBatches.filter((b) => b.status === 'active');
    }
    return apiClient.get<PlantBatch[]>('/plant-batches?status=active');
  },

  getBySetup: async (setupId: string): Promise<PlantBatch[]> => {
    if (DEV_MODE) {
      return typedBatches.filter((b) => b.setupId === setupId);
    }
    return apiClient.get<PlantBatch[]>(`/plant-batches?setupId=${setupId}`);
  },

  getById: async (id: string): Promise<PlantBatch | undefined> => {
    if (DEV_MODE) {
      return typedBatches.find((b) => b.id === id);
    }
    return apiClient.get<PlantBatch>(`/plant-batches/${id}`);
  },

  create: async (data: Omit<PlantBatch, 'id'>): Promise<PlantBatch> => {
    if (DEV_MODE) {
      const newBatch: PlantBatch = { ...data, id: `batch-${Date.now()}` };
      return newBatch;
    }
    return apiClient.post<PlantBatch>('/plant-batches', data);
  },

  update: async (id: string, data: Partial<PlantBatch>): Promise<PlantBatch> => {
    if (DEV_MODE) {
      const existing = typedBatches.find((b) => b.id === id);
      if (!existing) throw new Error(`Plant batch ${id} not found`);
      return { ...existing, ...data };
    }
    return apiClient.put<PlantBatch>(`/plant-batches/${id}`, data);
  },
};
