import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';

import { ToastHost } from '@/components/organisms/ToastHost';
import { CrashScreen } from '@/pages/CrashScreen';
import { navigationTheme, stackScreenOptions } from '@/root/navigation/navigationOptions';
import { useTvMenuKey } from '@/root/navigation/useTvMenuKey';
import { queryClient } from '@/root/queryClient';

// Home stays at the bottom of the stack even when the app opens on a deep link (e.g. straight
// into a player), so Back always has somewhere to go.
export const unstable_settings = { anchor: 'index' };

/**
 * Root of every screen: data cache, navigation theme, the stack (with the crash screen), and
 * toasts above it all.
 */
const RootLayout = () => {
  useTvMenuKey();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        {/* A screen that throws while rendering shows CrashScreen instead; the stack stays up. */}
        <Stack screenOptions={stackScreenOptions} unstable_screenErrorBoundary={CrashScreen} />
      </ThemeProvider>
      <ToastHost />
    </QueryClientProvider>
  );
};

export default RootLayout;
