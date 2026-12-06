import { Stack } from 'expo-router';

import { ToastHost } from '@/components/organisms/ToastHost';
import { CrashScreen } from '@/pages/CrashScreen';

import { STACK_SCREEN_OPTIONS } from './RootLayout.constants';
import { useTvMenuKey } from './useTvMenuKey';

/**
 * The page around every screen: the stack (with the crash screen) and toasts above it all. The
 * route (src/app/_layout.tsx) wraps it in AppProviders.
 */
export const RootLayout = () => {
  useTvMenuKey();

  return (
    <>
      {/* A screen that throws while rendering shows CrashScreen instead; the stack stays up. */}
      <Stack screenOptions={STACK_SCREEN_OPTIONS} unstable_screenErrorBoundary={CrashScreen} />
      <ToastHost />
    </>
  );
};
