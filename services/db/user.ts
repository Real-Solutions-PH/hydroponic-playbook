import { getDb } from './database';
import type { UserProfile } from '../../types/data';

function rowToProfile(row: Record<string, unknown>): UserProfile {
  return {
    id: row.id as string,
    name: row.name as string,
    farmName: row.farmName as string,
    location: row.location as string,
    email: row.email as string,
    avatarUrl: (row.avatarUrl as string | null) ?? null,
    setupCount: row.setupCount as number,
    activeCrops: row.activeCrops as number,
    memberSince: row.memberSince as string,
    preferences: (() => { try { return JSON.parse(row.preferences as string); } catch { return {}; } })(),
  };
}

export const userDb = {
  getProfile: async (): Promise<UserProfile> => {
    const db = await getDb();
    const row = await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM user_profile LIMIT 1');
    if (!row) throw new Error('User profile not found');
    return rowToProfile(row);
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const db = await getDb();
    const existing = await userDb.getProfile();
    const updated = { ...existing, ...data };
    await db.runAsync(
      `UPDATE user_profile SET name=?, farmName=?, location=?, email=?, avatarUrl=?, setupCount=?, activeCrops=?, memberSince=?, preferences=? WHERE id=?`,
      updated.name, updated.farmName, updated.location, updated.email,
      updated.avatarUrl ?? null, updated.setupCount, updated.activeCrops,
      updated.memberSince, JSON.stringify(updated.preferences), updated.id
    );
    return updated;
  },

  updatePreferences: async (prefs: Partial<UserProfile['preferences']>): Promise<UserProfile> => {
    const existing = await userDb.getProfile();
    return userDb.updateProfile({ preferences: { ...existing.preferences, ...prefs } });
  },
};
