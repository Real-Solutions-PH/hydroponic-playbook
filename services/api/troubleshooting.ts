import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { TroubleshootItem } from '../../types/data';
import troubleshootingJson from '../../data/troubleshooting.json';

const typedItems = troubleshootingJson as TroubleshootItem[];

export const troubleshootingApi = {
  getAll: async (): Promise<TroubleshootItem[]> => {
    if (DEV_MODE) {
      return typedItems;
    }
    return apiClient.get<TroubleshootItem[]>('/troubleshooting');
  },
};
