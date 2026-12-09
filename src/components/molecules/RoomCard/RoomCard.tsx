import { Image } from 'expo-image';
import { memo, useCallback, useState } from 'react';
import { findNodeHandle, Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { useFocusScale } from '@/hooks/useFocusScale';
import { HEART_GLYPH } from '@/theme/glyphs.constants';
import { roomCardLayout } from '@/theme/theme';
import { formatCompactCount } from '@/utils/format';

import { LONG_PRESS_DELAY_MS } from './RoomCard.constants';
import { styles } from './RoomCard.styles';

import type { RoomCardProps } from './RoomCard.types';
import type { LiveStatus } from '@/features/rooms/model/liveStatus.types';
import type { Room } from '@/features/rooms/model/room.types';
import type { ComponentRef } from 'react';

const RoomCardComponent = ({
  room,
  index,
  width,
  isFavourite = false,
  liveStatus = 'live',
  hasTVPreferredFocus = false,
  blocksFocusUp = false,
  onPress,
  onLongPress,
  onFocus,
  onBlur,
}: RoomCardProps) => {
  const { isFocused, animatedStyle, handleFocus, handleBlur } = useFocusScale();
  const [focusUpTarget, setFocusUpTarget] = useState<number>();
  const thumbnailHeight = Math.round(width / roomCardLayout.thumbnailAspectRatio);
  const isOffline = liveStatus === 'offline';

  // A card that is its own next card upwards keeps focus when Up is pressed.
  const cardRef = useCallback(
    (card: ComponentRef<typeof Pressable> | null) => {
      setFocusUpTarget(blocksFocusUp ? (findNodeHandle(card) ?? undefined) : undefined);
    },
    [blocksFocusUp],
  );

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
      ref={cardRef}
      onPress={handlePress}
      onLongPress={onLongPress ? handleLongPress : undefined}
      delayLongPress={LONG_PRESS_DELAY_MS}
      onFocus={handleCardFocus}
      onBlur={handleCardBlur}
      hasTVPreferredFocus={hasTVPreferredFocus}
      nextFocusUp={focusUpTarget}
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
                {getMonogram(room.username)}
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
            {room.username}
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
const getMonogram = (username: string): string => {
  return username.trim().charAt(0).toUpperCase() || '?';
};

const describeCard = (room: Room, liveStatus: LiveStatus, isFavourite: boolean): string => {
  const statusText =
    liveStatus === 'live' ? `${formatCompactCount(room.viewerCount)} viewers` : liveStatus;

  return [room.username, statusText, isFavourite ? 'favourite' : null]
    .filter((part) => part !== null)
    .join(', ');
};

export const RoomCard = memo(RoomCardComponent);
