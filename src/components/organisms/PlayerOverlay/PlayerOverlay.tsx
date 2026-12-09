import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/atoms/AppText';
import { VerticalFade } from '@/components/atoms/VerticalFade';
import { KeyHint } from '@/components/molecules/KeyHint';
import { HEART_GLYPH } from '@/theme/glyphs.constants';
import { scrimStrongOpacity } from '@/theme/theme';
import { formatDuration, formatInteger, formatViewerCount } from '@/utils/format';

import { FADE_DURATION_MS, PANEL_FADE_HEIGHT } from './PlayerOverlay.constants';
import { styles } from './PlayerOverlay.styles';

import type { PlayerOverlayProps } from './PlayerOverlay.types';

/** Fades the overlay in and out on the UI thread. */
const useFadeStyle = (isVisible: boolean) => {
  const opacity = useSharedValue(isVisible ? 1 : 0);

  useEffect(() => {
    opacity.set(withTiming(isVisible ? 1 : 0, { duration: FADE_DURATION_MS }));
  }, [isVisible, opacity]);

  return useAnimatedStyle(() => ({ opacity: opacity.get() }));
};

export const PlayerOverlay = ({
  isVisible,
  username,
  room,
  queuePosition,
  isPlaying,
  isFavourite,
}: PlayerOverlayProps) => {
  const fadeStyle = useFadeStyle(isVisible);
  const canZap = queuePosition !== null && queuePosition.total > 1;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.container, fadeStyle]}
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
            {username}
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
};
