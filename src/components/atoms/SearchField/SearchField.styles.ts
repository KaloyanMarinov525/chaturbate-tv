import { StyleSheet } from 'react-native';

import { colors, radii, spacing, typography } from '../../../theme/theme';

export const styles = StyleSheet.create({
  field: {
    ...typography.subheading,
    minWidth: 420,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  fieldFocused: {
    borderColor: colors.focusRing,
  },
});
