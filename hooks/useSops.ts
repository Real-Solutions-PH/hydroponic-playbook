import { useCallback } from 'react';
import { useApi } from './useApi';
import { sopsApi } from '../services/api';
import type { SOP } from '../types/data';

export function useSops() {
  const fetcher = useCallback(() => sopsApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<SOP[]>(fetcher);

  return {
    sops: data ?? [],
    loading,
    error,
    refetch,
  };
}

export function useSop(id: string) {
  const fetcher = useCallback(() => sopsApi.getById(id), [id]);
  const { data, loading, error, refetch } = useApi<SOP | undefined>(fetcher);

  return {
    sop: data ?? null,
    loading,
    error,
    refetch,
  };
}
