import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import type { SOP } from '../../types/data';
import sopsJson from '../../data/sop.json';

const typedSops = sopsJson as SOP[];
const useLocalData = STORAGE_MODE !== 'api';

export const sopsApi = {
  getAll: async (): Promise<SOP[]> => {
    if (useLocalData) {
      return typedSops;
    }
    return apiClient.get<SOP[]>('/sops');
  },

  getById: async (id: string): Promise<SOP | undefined> => {
    if (useLocalData) {
      return typedSops.find((s) => s.id === id);
    }
    return apiClient.get<SOP>(`/sops/${id}`);
  },
};
