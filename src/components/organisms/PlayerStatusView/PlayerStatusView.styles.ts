import { StyleSheet } from 'react-native';

import { PLAYER_OVERLAY_PANEL_HEIGHT } from '@/components/organisms/PlayerOverlay';
import { colors, radii, scaleSize, spacing } from '@/theme/theme';

export const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.scrim,
  },
  problemBackground: {
    // The info panel stays up while a problem is shown; centre the card in the space above it.
    paddingBottom: PLAYER_OVERLAY_PANEL_HEIGHT,
    backgroundColor: colors.scrimLight,
  },
  problemCard: {
    borderRadius: radii.lg,
    backgroundColor: colors.scrim,
    maxWidth: scaleSize(620),
  },
});
