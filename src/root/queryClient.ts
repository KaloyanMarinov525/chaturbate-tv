import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

// React Query's "window focus" maps to the app being in the foreground on TV.
focusManager.setEventListener((handleFocus) => {
  const subscription = AppState.addEventListener('change', (appStateStatus) => {
    handleFocus(appStateStatus === 'active');
  });

  return () => {
    subscription.remove();
  };
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60_000,
      retry: 2,
      refetchOnWindowFocus: true,
    },
  },
});
