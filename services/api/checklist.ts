import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { ChecklistData } from '../../types/data';
import checklistJson from '../../data/checklist.json';

const typedChecklist = checklistJson as ChecklistData;

export const checklistApi = {
  getData: async (): Promise<ChecklistData> => {
    if (DEV_MODE) {
      return typedChecklist;
    }
    return apiClient.get<ChecklistData>('/checklist');
  },
};
