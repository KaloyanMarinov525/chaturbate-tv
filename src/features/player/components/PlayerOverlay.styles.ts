import { StyleSheet } from 'react-native';

import { colors, radii, spacing, tvSafeArea } from '../../../ui/theme';

export const styles = StyleSheet.create({
  container: {
    justifyContent: 'flex-end',
  },
  panel: {
    gap: spacing.sm,
    paddingHorizontal: tvSafeArea.horizontal,
    paddingTop: spacing.sm,
    paddingBottom: tvSafeArea.vertical + spacing.md,
    backgroundColor: colors.scrimStrong,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flexShrink: 1,
  },
  favouritePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.accentSecondary,
  },
  livePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.live,
  },
  subject: {
    maxWidth: 760,
  },
  hints: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginTop: spacing.sm,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  keyCap: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
});
