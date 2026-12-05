import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { formatDuration, formatInteger, formatViewerCount } from '../../../shared/format';
import { AppText } from '../../../ui/AppText';
import { HEART_GLYPH } from '../../../ui/glyphs';
import { scrimStrongOpacity } from '../../../ui/theme';
import { VerticalFade } from '../../../ui/VerticalFade';

import { FADE_DURATION_MS, PANEL_FADE_HEIGHT } from './PlayerOverlay.constants';
import { styles } from './PlayerOverlay.styles';

import type { KeyHintProps, PlayerOverlayProps } from './PlayerOverlay.types';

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

const KeyHint = ({ keyLabel, action }: KeyHintProps) => {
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
};

export const PlayerOverlay = ({
  isVisible,
  username,
  room,
  queuePosition,
  isPlaying,
  isFavourite,
}: PlayerOverlayProps) => {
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
};
