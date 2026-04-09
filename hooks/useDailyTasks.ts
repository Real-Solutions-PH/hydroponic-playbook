import { useState, useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { dailyTasksApi } from '../services/api';
import type { DailyTask, TaskStatus } from '../types/data';

export function useDailyTasks() {
  const fetcher = useCallback(() => dailyTasksApi.getAll(), []);
  const { data, loading, error, refetch } = useApi<DailyTask[]>(fetcher);

  const [localStatuses, setLocalStatuses] = useState<Record<string, TaskStatus>>({});

  const tasks = useMemo(() => {
    if (!data) return [];
    return data.map((t) => ({
      ...t,
      status: localStatuses[t.id] ?? t.status,
    }));
  }, [data, localStatuses]);

  const toggleTask = useCallback((id: string) => {
    setLocalStatuses((prev) => {
      const current = prev[id] ?? data?.find((t) => t.id === id)?.status ?? 'pending';
      return { ...prev, [id]: current === 'done' ? 'pending' : 'done' };
    });
  }, [data]);

  const bySetup = useMemo(() => {
    const grouped: Record<string, DailyTask[]> = {};
    for (const task of tasks) {
      if (!grouped[task.setupId]) grouped[task.setupId] = [];
      grouped[task.setupId].push(task);
    }
    return grouped;
  }, [tasks]);

  const completedCount = useMemo(() => tasks.filter((t) => t.status === 'done').length, [tasks]);
  const totalCount = tasks.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const resetAll = useCallback(() => setLocalStatuses({}), []);

  return {
    tasks,
    bySetup,
    completedCount,
    totalCount,
    completionRate,
    toggleTask,
    resetAll,
    loading,
    error,
    refetch,
  };
}
