import { StyleSheet } from 'react-native';

import { colors, radii, spacing } from '../../../theme/theme';

export const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.scrim,
  },
  badgeFavourite: {
    backgroundColor: colors.accentSecondary,
  },
});
