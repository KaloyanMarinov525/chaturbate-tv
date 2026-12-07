import { StyleSheet } from 'react-native';

import { colors, scaleSize, spacing } from '@/theme/theme';

export const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  divider: {
    width: scaleSize(2),
    height: scaleSize(24),
    marginHorizontal: spacing.sm,
    backgroundColor: colors.border,
  },
  tagRow: {
    marginHorizontal: -spacing.sm,
  },
  tagRowContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
