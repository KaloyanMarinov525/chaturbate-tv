import { DarkTheme } from '@react-navigation/native';

import { colors } from '../../theme/theme';

import type { Theme } from '@react-navigation/native';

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
