import { Image } from 'expo-image';
import { memo, useCallback } from 'react';
import { Animated, Pressable, View } from 'react-native';

import { formatCompactCount } from '../../../shared/format';
import { AppText } from '../../../ui/AppText';
import { HEART_GLYPH } from '../../../ui/glyphs';
import { roomCardLayout } from '../../../ui/theme';
import { useFocusScale } from '../../../ui/useFocusScale';

import { LONG_PRESS_DELAY_MS } from './RoomCard.constants';
import { styles } from './RoomCard.styles';

import type { BadgeProps, RoomCardProps } from './RoomCard.types';
import type { LiveStatus } from '../model/liveStatus';
import type { Room } from '../model/room';

const RoomCardComponent = ({
  room,
  index,
  width,
  isFavourite = false,
  liveStatus = 'live',
  hasTVPreferredFocus = false,
  onPress,
  onLongPress,
  onFocus,
  onBlur,
}: RoomCardProps) => {
  const { isFocused, animatedStyle, handleFocus, handleBlur } = useFocusScale();
  const thumbnailHeight = Math.round(width / roomCardLayout.thumbnailAspectRatio);
  const isOffline = liveStatus === 'offline';

  const handlePress = useCallback(() => {
    onPress(room, index);
  }, [index, onPress, room]);

  const handleLongPress = useCallback(() => {
    onLongPress?.(room, index);
  }, [index, onLongPress, room]);

  const handleCardFocus = useCallback(() => {
    handleFocus();
    onFocus?.(room, index);
  }, [handleFocus, index, onFocus, room]);

  const handleCardBlur = useCallback(() => {
    handleBlur();
    onBlur?.(room, index);
  }, [handleBlur, index, onBlur, room]);

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={onLongPress ? handleLongPress : undefined}
      delayLongPress={LONG_PRESS_DELAY_MS}
      onFocus={handleCardFocus}
      onBlur={handleCardBlur}
      hasTVPreferredFocus={hasTVPreferredFocus}
      accessibilityRole="button"
      accessibilityLabel={describeCard(room, liveStatus, isFavourite)}
    >
      <Animated.View style={[{ width }, animatedStyle]}>
        <View
          style={[
            styles.thumbnailFrame,
            { height: thumbnailHeight },
            isFocused && styles.thumbnailFrameFocused,
          ]}
        >
          {room.thumbnailUrl ? null : (
            <View style={styles.monogram}>
              <AppText variant="title" tone="muted">
                {getMonogram(room.displayName)}
              </AppText>
            </View>
          )}

          <Image
            source={room.thumbnailUrl ? { uri: room.thumbnailUrl } : null}
            style={[styles.thumbnail, isOffline && styles.thumbnailOffline]}
            contentFit="cover"
            transition={180}
            // Live thumbnails are cache-busted on every feed refresh, so keeping them on disk only
            // fills storage; saved (offline/unknown) rooms keep theirs across app restarts.
            cachePolicy={liveStatus === 'live' ? 'memory' : 'memory-disk'}
            recyclingKey={room.username}
          />

          <View style={styles.topBadges}>
            {room.isHd ? <Badge label="HD" /> : null}
            {isFavourite ? <Badge label={HEART_GLYPH} tone="favourite" /> : null}
          </View>

          {liveStatus === 'unknown' ? null : (
            <View style={styles.viewerPill}>
              <View style={[styles.statusDot, isOffline && styles.statusDotOffline]} />
              <AppText variant="caption">
                {isOffline ? 'Offline' : formatCompactCount(room.viewerCount)}
              </AppText>
            </View>
          )}
        </View>

        <View style={styles.meta}>
          <AppText
            variant="subheading"
            numberOfLines={1}
            tone={isFocused ? 'primary' : 'secondary'}
          >
            {room.displayName}
          </AppText>
          {isFocused && room.subject ? (
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {room.subject}
            </AppText>
          ) : null}
        </View>
      </Animated.View>
    </Pressable>
  );
};

/** Shown instead of a thumbnail for rooms that have none (e.g. opened by name from search). */
function getMonogram(displayName: string): string {
  return displayName.trim().charAt(0).toUpperCase() || '?';
}

function describeCard(room: Room, liveStatus: LiveStatus, isFavourite: boolean): string {
  const statusText =
    liveStatus === 'live' ? `${formatCompactCount(room.viewerCount)} viewers` : liveStatus;

  return [room.displayName, statusText, isFavourite ? 'favourite' : null]
    .filter((part) => part !== null)
    .join(', ');
}

const Badge = ({ label, tone = 'neutral' }: BadgeProps) => {
  return (
    <View style={[styles.badge, tone === 'favourite' && styles.badgeFavourite]}>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
};

export const RoomCard = memo(RoomCardComponent);
