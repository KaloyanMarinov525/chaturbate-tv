import { StyleSheet } from 'react-native';

import { colors, radii, roomCardLayout, spacing } from '../../../ui/theme';

export const styles = StyleSheet.create({
  thumbnailFrame: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  thumbnailFrameFocused: {
    borderColor: colors.focusRing,
  },
  thumbnail: {
    flex: 1,
  },
  monogram: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailOffline: {
    opacity: 0.35,
  },
  topBadges: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.scrim,
  },
  badgeFavourite: {
    backgroundColor: colors.accentSecondary,
  },
  viewerPill: {
    position: 'absolute',
    left: spacing.sm,
    bottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.scrim,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.live,
  },
  statusDotOffline: {
    backgroundColor: colors.offline,
  },
  meta: {
    height: roomCardLayout.metaHeight,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xxs,
  },
});
