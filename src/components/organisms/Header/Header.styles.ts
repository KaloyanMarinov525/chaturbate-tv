import { StyleSheet } from 'react-native';

import { colors, radii, spacing, tvSafeArea } from '@/theme/theme';

export const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingHorizontal: tvSafeArea.horizontal,
    paddingTop: tvSafeArea.vertical,
    backgroundColor: colors.background,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleBlock: {
    gap: spacing.xs,
    flexShrink: 1,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.accentSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
