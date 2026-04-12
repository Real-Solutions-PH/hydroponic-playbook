import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { plantBatchesDb } from '../db/plantBatches';
import type { PlantBatch } from '../../types/data';
import batchesJson from '../../data/plantBatches.json';

const typedBatches = batchesJson as PlantBatch[];

export const plantBatchesApi = {
  getAll: async (): Promise<PlantBatch[]> => {
    if (STORAGE_MODE === 'sqlite') return plantBatchesDb.getAll();
    if (STORAGE_MODE === 'local-json') return typedBatches;
    return apiClient.get<PlantBatch[]>('/plant-batches');
  },

  getActive: async (): Promise<PlantBatch[]> => {
    if (STORAGE_MODE === 'sqlite') return plantBatchesDb.getActive();
    if (STORAGE_MODE === 'local-json') return typedBatches.filter((b) => b.status === 'active');
    return apiClient.get<PlantBatch[]>('/plant-batches?status=active');
  },

  getBySetup: async (setupId: string): Promise<PlantBatch[]> => {
    if (STORAGE_MODE === 'sqlite') return plantBatchesDb.getBySetup(setupId);
    if (STORAGE_MODE === 'local-json') return typedBatches.filter((b) => b.setupId === setupId);
    return apiClient.get<PlantBatch[]>(`/plant-batches?setupId=${setupId}`);
  },

  getById: async (id: string): Promise<PlantBatch | undefined> => {
    if (STORAGE_MODE === 'sqlite') return plantBatchesDb.getById(id);
    if (STORAGE_MODE === 'local-json') return typedBatches.find((b) => b.id === id);
    return apiClient.get<PlantBatch>(`/plant-batches/${id}`);
  },

  create: async (data: Omit<PlantBatch, 'id'>): Promise<PlantBatch> => {
    if (STORAGE_MODE === 'sqlite') return plantBatchesDb.create(data);
    if (STORAGE_MODE === 'local-json') {
      const newBatch: PlantBatch = { ...data, id: `batch-${Date.now()}` };
      return newBatch;
    }
    return apiClient.post<PlantBatch>('/plant-batches', data);
  },

  update: async (id: string, data: Partial<PlantBatch>): Promise<PlantBatch> => {
    if (STORAGE_MODE === 'sqlite') return plantBatchesDb.update(id, data);
    if (STORAGE_MODE === 'local-json') {
      const existing = typedBatches.find((b) => b.id === id);
      if (!existing) throw new Error(`Plant batch ${id} not found`);
      return { ...existing, ...data };
    }
    return apiClient.put<PlantBatch>(`/plant-batches/${id}`, data);
  },
};
