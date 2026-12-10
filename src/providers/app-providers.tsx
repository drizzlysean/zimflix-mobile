import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from '@/providers/auth-provider';
import { queryClient } from '@/lib/query-client';
import { configureNotifications } from '@/lib/notifications';
import { ThemeProvider } from '@/theme/theme-provider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    configureNotifications();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>{children}</AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
