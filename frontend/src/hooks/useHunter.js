import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

/**
 * Custom React Query hook for fetching current Hunter profile.
 */
export const useHunter = () => {
  return useQuery({
    queryKey: ['hunterProfile'],
    queryFn: async () => {
      const response = await api.get('/hunter/profile');
      return response.data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
