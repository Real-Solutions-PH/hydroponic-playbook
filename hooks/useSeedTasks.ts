import { useState, useCallback, useMemo } from 'react';
import { useApi } from './useApi';
import { seedTasksApi } from '../services/api';
import type { SeedTask, TaskStatus } from '../types/data';

export function useSeedTasks() {
  const fetcher = useCallback(() => seedTasksApi.getTodayAndOverdue(), []);
  const { data, loading, error, refetch } = useApi<SeedTask[]>(fetcher);

  const [localStatuses, setLocalStatuses] = useState<Record<string, TaskStatus>>({});

  const tasks = useMemo(() => {
    if (!data) return [];
    return data.map((t) => ({
      ...t,
      status: localStatuses[t.id] ?? t.status,
    }));
  }, [data, localStatuses]);

  const toggleTask = useCallback(
    (id: string) => {
      setLocalStatuses((prev) => {
        const current = prev[id] ?? data?.find((t) => t.id === id)?.status ?? 'pending';
        const next: TaskStatus = current === 'done' ? 'pending' : 'done';
        seedTasksApi.updateStatus(id, next).catch(() => {});
        return { ...prev, [id]: next };
      });
    },
    [data]
  );

  const byBatch = useMemo(() => {
    const grouped: Record<string, SeedTask[]> = {};
    for (const task of tasks) {
      if (!grouped[task.seedBatchId]) grouped[task.seedBatchId] = [];
      grouped[task.seedBatchId].push(task);
    }
    return grouped;
  }, [tasks]);

  const completedCount = useMemo(() => tasks.filter((t) => t.status === 'done').length, [tasks]);
  const totalCount = tasks.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return {
    tasks,
    byBatch,
    completedCount,
    totalCount,
    completionRate,
    toggleTask,
    loading,
    error,
    refetch,
  };
}
