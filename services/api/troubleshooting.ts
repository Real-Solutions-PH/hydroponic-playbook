import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import type { TroubleshootItem } from '../../types/data';
import troubleshootingJson from '../../data/troubleshooting.json';

const typedItems = troubleshootingJson as TroubleshootItem[];
const useLocalData = STORAGE_MODE !== 'api';

export const troubleshootingApi = {
  getAll: async (): Promise<TroubleshootItem[]> => {
    if (useLocalData) {
      return typedItems;
    }
    return apiClient.get<TroubleshootItem[]>('/troubleshooting');
  },
};
