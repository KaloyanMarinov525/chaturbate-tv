import { DarkTheme } from 'expo-router';

import { colors } from '@/theme/theme';

import type { NativeStackNavigationOptions, Theme } from 'expo-router';

/** Dark navigation theme in the app's colours, so no white flashes between screens. */
export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.surface,
    primary: colors.accent,
    text: colors.textPrimary,
    border: colors.border,
  },
};

/** Full-screen TV screens: no header unless a screen sets one (`useHeader`), a short fade. */
export const stackScreenOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'fade',
  contentStyle: { backgroundColor: colors.background },
};
