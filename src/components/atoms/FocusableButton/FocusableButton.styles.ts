import { StyleSheet } from 'react-native';

import { colors, radii, scaleSize, spacing } from '@/theme/theme';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: scaleSize(2),
    borderColor: 'transparent',
  },
  selected: {
    backgroundColor: colors.accent,
  },
  focused: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.focusRing,
  },
  focusedLabel: {
    color: colors.background,
  },
  disabled: {
    opacity: 0.4,
  },
});

export const variantStyles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceRaised,
  },
  primary: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.accent,
  },
  secondary: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceRaised,
  },
});
