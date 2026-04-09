import { useCallback } from 'react';
import { useApi } from './useApi';
import { quickReferenceApi } from '../services/api';
import type { QuickReferenceData } from '../types/data';

export function useQuickReference() {
  const fetcher = useCallback(() => quickReferenceApi.getData(), []);
  const { data, loading, error, refetch } = useApi<QuickReferenceData>(fetcher);

  return {
    data,
    systemComparison: data?.systemComparison ?? null,
    financials: data?.financials ?? null,
    nutrientMixing: data?.nutrientMixing ?? null,
    revenueChannels: data?.revenueChannels ?? [],
    loading,
    error,
    refetch,
  };
}
