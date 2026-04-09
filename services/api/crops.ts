import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { Crop, CropsData } from '../../types/data';
import cropsJson from '../../data/crops.json';

const typedCrops = cropsJson as CropsData;

export const cropsApi = {
  getAll: async (): Promise<Crop[]> => {
    if (DEV_MODE) {
      return [...typedCrops.nft, ...typedCrops.dutchBucket];
    }
    return apiClient.get<Crop[]>('/crops');
  },

  getById: async (id: string): Promise<Crop | undefined> => {
    if (DEV_MODE) {
      const all = [...typedCrops.nft, ...typedCrops.dutchBucket];
      return all.find((c) => c.id === id);
    }
    return apiClient.get<Crop>(`/crops/${id}`);
  },

  getBySystem: async (system: string): Promise<Crop[]> => {
    if (DEV_MODE) {
      if (system === 'NFT') return typedCrops.nft;
      if (system === 'Dutch Bucket') return typedCrops.dutchBucket;
      return [...typedCrops.nft, ...typedCrops.dutchBucket];
    }
    return apiClient.get<Crop[]>(`/crops?system=${encodeURIComponent(system)}`);
  },
};
