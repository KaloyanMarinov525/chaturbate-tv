import { StyleSheet } from 'react-native';

import { scaleSize, spacing } from '@/theme/theme';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  compact: {
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    paddingHorizontal: 0,
    gap: spacing.sm,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    maxWidth: scaleSize(560),
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  actionsColumn: {
    flexDirection: 'column',
    alignItems: 'stretch',
    minWidth: scaleSize(220),
  },
});
