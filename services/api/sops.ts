import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { SOP } from '../../types/data';
import sopsJson from '../../data/sop.json';

const typedSops = sopsJson as SOP[];

export const sopsApi = {
  getAll: async (): Promise<SOP[]> => {
    if (DEV_MODE) {
      return typedSops;
    }
    return apiClient.get<SOP[]>('/sops');
  },

  getById: async (id: string): Promise<SOP | undefined> => {
    if (DEV_MODE) {
      return typedSops.find((s) => s.id === id);
    }
    return apiClient.get<SOP>(`/sops/${id}`);
  },
};
