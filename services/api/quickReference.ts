import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { QuickReferenceData } from '../../types/data';
import quickRefJson from '../../data/quickReference.json';

const typedData = quickRefJson as QuickReferenceData;

export const quickReferenceApi = {
  getData: async (): Promise<QuickReferenceData> => {
    if (DEV_MODE) {
      return typedData;
    }
    return apiClient.get<QuickReferenceData>('/quick-reference');
  },
};
