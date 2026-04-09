import { useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { setupsApi } from '../services/api';
import type { Setup } from '../types/data';

export function useSetups() {
  const fetcher = useCallback(() => setupsApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<Setup[]>(fetcher);

  const setups = data ?? [];
  const activeSetups = useMemo(() => setups.filter((s) => s.status === 'active'), [setups]);
  const archivedSetups = useMemo(() => setups.filter((s) => s.status === 'archived'), [setups]);

  return {
    setups,
    activeSetups,
    archivedSetups,
    loading,
    error,
    refetch,
  };
}

export function useSetup(id: string) {
  const fetcher = useCallback(() => setupsApi.getById(id), [id]);
  const { data, loading, error, refetch } = useApi<Setup | undefined>(fetcher);

  return {
    setup: data ?? null,
    loading,
    error,
    refetch,
  };
}
