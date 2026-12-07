import { colors } from '@/theme/theme';

import type { NativeStackNavigationOptions } from 'expo-router';

/** Full-screen TV screens: no header unless a screen sets one (`useHeader`), a short fade. */
export const STACK_SCREEN_OPTIONS: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'fade',
  contentStyle: { backgroundColor: colors.background },
};
