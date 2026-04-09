import { useCallback } from 'react';
import { useApi } from './useApi';
import { dashboardApi } from '../services/api';
import type { DashboardData } from '../types/data';

export function useDashboard() {
  const fetcher = useCallback(() => dashboardApi.getData(), []);
  const { data, loading, error, refetch } = useApi<DashboardData>(fetcher);

  return {
    dashboard: data,
    stats: data?.stats ?? null,
    recentActivity: data?.recentActivity ?? [],
    upcomingHarvests: data?.upcomingHarvests ?? [],
    alerts: data?.alerts ?? [],
    loading,
    error,
    refetch,
  };
}
