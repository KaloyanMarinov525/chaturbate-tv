import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { formatDuration, formatInteger, formatViewerCount } from '../../../shared/format';
import { AppText } from '../../../ui/AppText';
import { HEART_GLYPH } from '../../../ui/glyphs';
import { colors, radii, scrimStrongOpacity, spacing, tvSafeArea } from '../../../ui/theme';
import { VerticalFade } from '../../../ui/VerticalFade';

import type { Room } from '../../rooms/model/room';

const FADE_DURATION_MS = 220;
/** Gradient above the panel so the text area blends into bright video instead of a hard edge. */
const PANEL_FADE_HEIGHT = 120;

/** Height kept free above the bottom of the screen for the info panel (title, subject, hints). */
export const PLAYER_OVERLAY_PANEL_HEIGHT = 220;

export interface QueuePosition {
  index: number;
  total: number;
}

export interface PlayerOverlayProps {
  isVisible: boolean;
  username: string;
  /** Feed details; null for rooms that are not in the current snapshot. */
  room: Room | null;
  queuePosition: QueuePosition | null;
  /** The LIVE badge is shown only once video is actually playing. */
  isPlaying: boolean;
  isFavourite: boolean;
}

function useFade(isVisible: boolean): Animated.Value {
  const [opacity] = useState(() => new Animated.Value(isVisible ? 1 : 0));

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: isVisible ? 1 : 0,
      duration: FADE_DURATION_MS,
      useNativeDriver: true,
    }).start();
  }, [isVisible, opacity]);

  return opacity;
}

function KeyHint({ keyLabel, action }: { keyLabel: string; action: string }) {
  return (
    <View style={styles.hint}>
      <View style={styles.keyCap}>
        <AppText variant="caption">{keyLabel}</AppText>
      </View>
      <AppText variant="caption" tone="secondary">
        {action}
      </AppText>
    </View>
  );
}

export function PlayerOverlay({
  isVisible,
  username,
  room,
  queuePosition,
  isPlaying,
  isFavourite,
}: PlayerOverlayProps) {
  const opacity = useFade(isVisible);
  const canZap = queuePosition !== null && queuePosition.total > 1;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.container, { opacity }]}
      pointerEvents="none"
    >
      <VerticalFade height={PANEL_FADE_HEIGHT} maxOpacity={scrimStrongOpacity} />
      <View style={styles.panel}>
        <View style={styles.titleRow}>
          {isPlaying ? (
            <View style={styles.livePill}>
              <AppText variant="label">LIVE</AppText>
            </View>
          ) : null}
          <AppText variant="title" numberOfLines={1} style={styles.title}>
            {room?.displayName ?? username}
          </AppText>
          {isFavourite ? (
            <View style={styles.favouritePill}>
              <AppText variant="label">{HEART_GLYPH}</AppText>
            </View>
          ) : null}
          {queuePosition ? (
            <AppText variant="subheading" tone="muted">
              {formatInteger(queuePosition.index + 1)} / {formatInteger(queuePosition.total)}
            </AppText>
          ) : null}
        </View>

        {room ? (
          <AppText tone="secondary">
            {formatViewerCount(room.viewerCount)}
            {room.secondsOnline > 0 ? ` · live for ${formatDuration(room.secondsOnline)}` : ''}
          </AppText>
        ) : null}

        {room?.subject ? (
          <AppText variant="subheading" numberOfLines={2} style={styles.subject}>
            {room.subject}
          </AppText>
        ) : null}

        <View style={styles.hints}>
          {canZap ? <KeyHint keyLabel="◀ ▶" action="Switch room" /> : null}
          <KeyHint keyLabel="▲ ▼" action="Show info" />
          <KeyHint keyLabel="HOLD OK" action={isFavourite ? 'Remove favourite' : 'Add favourite'} />
          <KeyHint keyLabel="BACK" action="Rooms" />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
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
