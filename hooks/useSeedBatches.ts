import { useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { seedBatchesApi } from '../services/api';
import type { SeedBatch, LifecycleStage } from '../types/data';

export function useSeedBatches() {
  const fetcher = useCallback(() => seedBatchesApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<SeedBatch[]>(fetcher);

  const batches = data ?? [];
  const activeBatches = useMemo(() => batches.filter((b) => b.status === 'germinating'), [batches]);

  return {
    batches,
    activeBatches,
    loading,
    error,
    refetch,
  };
}

export function useSeedBatchMutations(refetch: () => void) {
  const createSeedBatch = useCallback(
    async (
      data: Omit<SeedBatch, 'id' | 'expectedHarvestDate'> & { harvestCycle: string },
      lifecycle: LifecycleStage[]
    ): Promise<SeedBatch> => {
      const batch = await seedBatchesApi.create(data, lifecycle);
      refetch();
      return batch;
    },
    [refetch]
  );

  const updateSeedBatchStatus = useCallback(
    async (id: string, status: SeedBatch['status']): Promise<void> => {
      await seedBatchesApi.updateStatus(id, status);
      refetch();
    },
    [refetch]
  );

  const deleteSeedBatch = useCallback(
    async (id: string): Promise<void> => {
      await seedBatchesApi.delete(id);
      refetch();
    },
    [refetch]
  );

  return { createSeedBatch, updateSeedBatchStatus, deleteSeedBatch };
}
