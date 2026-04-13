import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { seedBatchesDb } from '../db/seedBatches';
import { seedTasksApi } from './seedTasks';
import { generateSeedTasks, computeHarvestDate } from '../seedScheduler';
import type { SeedBatch, LifecycleStage } from '../../types/data';
import seedBatchesJson from '../../data/seedBatches.json';

const typedBatches = seedBatchesJson as SeedBatch[];
const localBatches: SeedBatch[] = [...typedBatches];

export const seedBatchesApi = {
  getAll: async (): Promise<SeedBatch[]> => {
    if (STORAGE_MODE === 'sqlite') return seedBatchesDb.getAll();
    if (STORAGE_MODE === 'local-json') return [...localBatches];
    return apiClient.get<SeedBatch[]>('/seed-batches');
  },

  getActive: async (): Promise<SeedBatch[]> => {
    if (STORAGE_MODE === 'sqlite') return seedBatchesDb.getActive();
    if (STORAGE_MODE === 'local-json') return localBatches.filter((b) => b.status === 'germinating');
    return apiClient.get<SeedBatch[]>('/seed-batches?status=germinating');
  },

  getById: async (id: string): Promise<SeedBatch | undefined> => {
    if (STORAGE_MODE === 'sqlite') return seedBatchesDb.getById(id);
    if (STORAGE_MODE === 'local-json') return localBatches.find((b) => b.id === id);
    return apiClient.get<SeedBatch>(`/seed-batches/${id}`);
  },

  create: async (
    data: Omit<SeedBatch, 'id' | 'expectedHarvestDate'> & { harvestCycle: string },
    lifecycle: LifecycleStage[]
  ): Promise<SeedBatch> => {
    const expectedHarvestDate = computeHarvestDate(data.seedingDate, data.harvestCycle);
    const batchData: Omit<SeedBatch, 'id'> = {
      cropId: data.cropId,
      cropName: data.cropName,
      quantity: data.quantity,
      seedingDate: data.seedingDate,
      expectedHarvestDate,
      status: data.status,
      notes: data.notes,
    };

    let batch: SeedBatch;

    if (STORAGE_MODE === 'sqlite') {
      batch = await seedBatchesDb.create(batchData);
    } else if (STORAGE_MODE === 'local-json') {
      batch = { ...batchData, id: `sb-${Date.now()}` };
      localBatches.push(batch);
    } else {
      batch = await apiClient.post<SeedBatch>('/seed-batches', batchData);
    }

    const tasks = generateSeedTasks(batch.id, batch.cropName, batch.cropId, batch.seedingDate, lifecycle);
    if (tasks.length > 0) {
      await seedTasksApi.createBulk(tasks);
    }

    return batch;
  },

  updateStatus: async (id: string, status: SeedBatch['status']): Promise<SeedBatch> => {
    if (STORAGE_MODE === 'sqlite') return seedBatchesDb.updateStatus(id, status);
    if (STORAGE_MODE === 'local-json') {
      const batch = localBatches.find((b) => b.id === id);
      if (!batch) throw new Error(`Seed batch ${id} not found`);
      batch.status = status;
      return { ...batch };
    }
    return apiClient.put<SeedBatch>(`/seed-batches/${id}`, { status });
  },

  delete: async (id: string): Promise<void> => {
    if (STORAGE_MODE === 'sqlite') {
      await seedBatchesDb.delete(id);
    } else if (STORAGE_MODE === 'local-json') {
      const idx = localBatches.findIndex((b) => b.id === id);
      if (idx !== -1) localBatches.splice(idx, 1);
    } else {
      await apiClient.del(`/seed-batches/${id}`);
    }
  },
};
