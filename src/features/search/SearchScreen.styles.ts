import { StyleSheet } from 'react-native';

import { colors, spacing } from '../../ui/theme';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  tagRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
