import { useCallback, useMemo, useState } from 'react';
import { useApi } from './useApi';
import { cropsApi } from '../services/api';
import type { Crop } from '../types/data';

export function useCrops() {
  const fetcher = useCallback(() => cropsApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<Crop[]>(fetcher);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('All');

  const crops = data ?? [];

  const filtered = useMemo(() => {
    let results = crops;
    if (filter !== 'All') {
      results = results.filter((c) => c.system === filter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (c) => c.name.toLowerCase().includes(q) || c.altName.toLowerCase().includes(q)
      );
    }
    return results;
  }, [crops, search, filter]);

  return {
    crops,
    filtered,
    search,
    setSearch,
    filter,
    setFilter,
    loading,
    error,
    refetch,
  };
}

export function useCrop(id: string) {
  const fetcher = useCallback(() => cropsApi.getById(id), [id]);
  const { data, loading, error, refetch } = useApi<Crop | undefined>(fetcher);

  return {
    crop: data ?? null,
    loading,
    error,
    refetch,
  };
}
