import { useQuery } from '@tanstack/react-query';

import { checkBackend } from '@/lib/backend';
import { isSupabaseConfigured } from '@/lib/supabase';

export function useBackendHealth() {
  return useQuery({
    queryKey: ['backend-health'],
    queryFn: checkBackend,
    enabled: isSupabaseConfigured,
    staleTime: 5 * 60_000,
    retry: false,
  });
}
