import { useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { plantBatchesApi } from '../services/api';
import type { PlantBatch } from '../types/data';

export function usePlantBatches() {
  const fetcher = useCallback(() => plantBatchesApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<PlantBatch[]>(fetcher);

  const batches = data ?? [];
  const activeBatches = useMemo(() => batches.filter((b) => b.status === 'active'), [batches]);
  const harvestReady = useMemo(() => batches.filter((b) => b.growthStage === 'harvest-ready' && b.status === 'active'), [batches]);

  return {
    batches,
    activeBatches,
    harvestReady,
    loading,
    error,
    refetch,
  };
}

export function usePlantBatchesBySetup(setupId: string) {
  const fetcher = useCallback(() => plantBatchesApi.getBySetup(setupId), [setupId]);
  const { data, loading, error, refetch } = useApi<PlantBatch[]>(fetcher);

  return {
    batches: data ?? [],
    loading,
    error,
    refetch,
  };
}
