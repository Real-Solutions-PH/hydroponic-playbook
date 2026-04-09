import { useState, useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { checklistApi } from '../services/api';
import type { ChecklistData } from '../types/data';

export function useChecklist() {
  const fetcher = useCallback(() => checklistApi.getData(), []);
  const { data, loading, error, refetch } = useApi<ChecklistData>(fetcher);

  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = useCallback((id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const resetAll = useCallback(() => setChecked({}), []);

  const totalItems = useMemo(() => {
    if (!data) return 0;
    return Object.values(data).reduce((sum, items) => sum + items.length, 0);
  }, [data]);

  const totalChecked = useMemo(() => Object.values(checked).filter(Boolean).length, [checked]);

  return {
    checklist: data,
    checked,
    toggle,
    resetAll,
    totalItems,
    totalChecked,
    loading,
    error,
    refetch,
  };
}
