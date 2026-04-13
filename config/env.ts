import { Platform } from 'react-native';

/**
 * Storage mode configuration.
 * - 'sqlite'     → persists data on device using expo-sqlite (recommended for mobile)
 * - 'local-json' → reads from bundled JSON files (in-memory only, resets on reload)
 * - 'api'        → fetches from remote API server
 */
export type StorageMode = 'sqlite' | 'local-json' | 'api';

export const STORAGE_MODE: StorageMode = Platform.OS === 'web' ? 'local-json' : 'sqlite';

export const API_BASE_URL = 'https://api.hydromanager.app/v1';

export const API_TIMEOUT = 10000;
