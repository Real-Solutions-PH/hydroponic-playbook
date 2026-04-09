import { useCallback } from 'react';
import { useApi } from './useApi';
import { userApi } from '../services/api';
import type { UserProfile } from '../types/data';

export function useUserProfile() {
  const fetcher = useCallback(() => userApi.getProfile(), []);
  const { data, loading, error, refetch } = useApi<UserProfile>(fetcher);

  return {
    user: data,
    loading,
    error,
    refetch,
  };
}
