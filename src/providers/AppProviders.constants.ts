import { DarkTheme } from 'expo-router';

import { colors } from '@/theme/theme';

import type { Theme } from 'expo-router';

/** Dark navigation theme in the app's colours, so no white flashes between screens. */
export const NAVIGATION_THEME: Theme = {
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
