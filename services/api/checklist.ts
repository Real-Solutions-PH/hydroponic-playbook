import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import type { ChecklistData } from '../../types/data';
import checklistJson from '../../data/checklist.json';

const typedChecklist = checklistJson as ChecklistData;
const useLocalData = STORAGE_MODE !== 'api';

export const checklistApi = {
  getData: async (): Promise<ChecklistData> => {
    if (useLocalData) {
      return typedChecklist;
    }
    return apiClient.get<ChecklistData>('/checklist');
  },
};
