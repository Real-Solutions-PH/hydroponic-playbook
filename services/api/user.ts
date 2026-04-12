import { STORAGE_MODE } from '../../config/env';
import { apiClient } from './client';
import { userDb } from '../db/user';
import type { UserProfile } from '../../types/data';
import userJson from '../../data/user.json';

const typedUser = userJson as UserProfile;

export const userApi = {
  getProfile: async (): Promise<UserProfile> => {
    if (STORAGE_MODE === 'sqlite') return userDb.getProfile();
    if (STORAGE_MODE === 'local-json') return typedUser;
    return apiClient.get<UserProfile>('/user/profile');
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    if (STORAGE_MODE === 'sqlite') return userDb.updateProfile(data);
    if (STORAGE_MODE === 'local-json') return { ...typedUser, ...data };
    return apiClient.put<UserProfile>('/user/profile', data);
  },

  updatePreferences: async (prefs: Partial<UserProfile['preferences']>): Promise<UserProfile> => {
    if (STORAGE_MODE === 'sqlite') return userDb.updatePreferences(prefs);
    if (STORAGE_MODE === 'local-json') return { ...typedUser, preferences: { ...typedUser.preferences, ...prefs } };
    return apiClient.put<UserProfile>('/user/preferences', prefs);
  },
};
