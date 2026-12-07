import { StyleSheet } from 'react-native';

import { colors, radii, scaleSize, spacing } from '@/theme/theme';

export const styles = StyleSheet.create({
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  keyCap: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    borderWidth: scaleSize(1),
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
});
