import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { DashboardData } from '../../types/data';
import dashboardJson from '../../data/dashboard.json';

const typedDashboard = dashboardJson as DashboardData;

export const dashboardApi = {
  getData: async (): Promise<DashboardData> => {
    if (DEV_MODE) {
      return typedDashboard;
    }
    return apiClient.get<DashboardData>('/dashboard');
  },
};
