import { StyleSheet } from 'react-native';

import { colors, radii, scaleSize, spacing, typography } from '@/theme/theme';

export const styles = StyleSheet.create({
  field: {
    ...typography.subheading,
    minWidth: scaleSize(420),
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: scaleSize(2),
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  fieldFocused: {
    borderColor: colors.focusRing,
  },
});
