import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import type { QuickReferenceData } from '../../types/data';
import quickRefJson from '../../data/quickReference.json';

const typedData = quickRefJson as QuickReferenceData;
const useLocalData = STORAGE_MODE !== 'api';

export const quickReferenceApi = {
  getData: async (): Promise<QuickReferenceData> => {
    if (useLocalData) {
      return typedData;
    }
    return apiClient.get<QuickReferenceData>('/quick-reference');
  },
};
