import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { dashboardDb } from '../db/dashboard';
import type { DashboardData } from '../../types/data';
import dashboardJson from '../../data/dashboard.json';

const typedDashboard = dashboardJson as DashboardData;

export const dashboardApi = {
  getData: async (): Promise<DashboardData> => {
    if (STORAGE_MODE === 'sqlite') return dashboardDb.getData();
    if (STORAGE_MODE === 'local-json') return typedDashboard;
    return apiClient.get<DashboardData>('/dashboard');
  },
};
