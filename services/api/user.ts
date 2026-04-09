import { DEV_MODE } from '../../config/env';
import { apiClient } from './client';
import type { UserProfile } from '../../types/data';
import userJson from '../../data/user.json';

const typedUser = userJson as UserProfile;

export const userApi = {
  getProfile: async (): Promise<UserProfile> => {
    if (DEV_MODE) {
      return typedUser;
    }
    return apiClient.get<UserProfile>('/user/profile');
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    if (DEV_MODE) {
      return { ...typedUser, ...data };
    }
    return apiClient.put<UserProfile>('/user/profile', data);
  },

  updatePreferences: async (prefs: Partial<UserProfile['preferences']>): Promise<UserProfile> => {
    if (DEV_MODE) {
      return { ...typedUser, preferences: { ...typedUser.preferences, ...prefs } };
    }
    return apiClient.put<UserProfile>('/user/preferences', prefs);
  },
};
