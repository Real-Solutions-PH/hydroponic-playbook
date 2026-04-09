import { useCallback, useMemo, useState } from 'react';
import { useApi } from './useApi';
import { troubleshootingApi } from '../services/api';
import type { TroubleshootItem } from '../types/data';

export function useTroubleshooting() {
  const fetcher = useCallback(() => troubleshootingApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<TroubleshootItem[]>(fetcher);

  const [search, setSearch] = useState('');

  const items = data ?? [];

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (i) =>
        i.problem.toLowerCase().includes(q) ||
        i.cause.toLowerCase().includes(q) ||
        i.solution.toLowerCase().includes(q)
    );
  }, [items, search]);

  return {
    items: filtered,
    allItems: items,
    search,
    setSearch,
    loading,
    error,
    refetch,
  };
}
