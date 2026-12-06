import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';

import { ToastHost } from '@/components/organisms/ToastHost';
import { navigationTheme, stackScreenOptions } from '@/root/navigation/navigationOptions';
import { useTvMenuKey } from '@/root/navigation/useTvMenuKey';
import { queryClient } from '@/root/queryClient';

// Home stays at the bottom of the stack even when the app opens on a deep link (e.g. straight
// into a player), so Back always has somewhere to go.
export const unstable_settings = { anchor: 'index' };

/** Root of every screen: data cache, navigation theme, the stack, and toasts above it all. */
const RootLayout = () => {
  useTvMenuKey();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        <Stack screenOptions={stackScreenOptions} />
      </ThemeProvider>
      <ToastHost />
    </QueryClientProvider>
  );
};

export default RootLayout;
