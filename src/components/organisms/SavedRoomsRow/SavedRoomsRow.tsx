import { useCallback, useImperativeHandle, useRef } from 'react';
import { FlatList } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { FocusRow } from '@/components/atoms/FocusRow';
import { RoomCard } from '@/components/molecules/RoomCard';
import { useFavouriteUsernames } from '@/features/favourites/hooks/useFavouriteUsernames';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { tvSafeArea } from '@/theme/theme';
import { formatInteger } from '@/utils/format';

import { styles } from './SavedRoomsRow.styles';

import type { SavedRoomsRowProps } from './SavedRoomsRow.types';
import type { RoomWithStatus } from '@/features/rooms/model/savedRoomList.types';
import type { ListRenderItemInfo } from 'react-native';

export const SavedRoomsRow = ({
  ref,
  title,
  savedRooms,
  preferredFocusIndex,
  onRoomPress,
  onRoomLongPress,
  onRoomFocus,
  onRoomBlur,
}: SavedRoomsRowProps) => {
  const layout = useCardGridLayout();
  const favouriteUsernames = useFavouriteUsernames();
  const listRef = useRef<FlatList<RoomWithStatus>>(null);
  const itemStride = layout.cardWidth + layout.gap;
  const liveCount = savedRooms.filter(({ liveStatus }) => liveStatus === 'live').length;
  // Before the room list has loaded every status is 'unknown': "0 live" would be wrong.
  const isStatusKnown = savedRooms.every(({ liveStatus }) => liveStatus !== 'unknown');
  const countText = isStatusKnown
    ? `${formatInteger(liveCount)} live of ${formatInteger(savedRooms.length)}`
    : formatInteger(savedRooms.length);

  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex: (index) => {
        listRef.current?.scrollToOffset({
          offset: Math.max(0, index - 1) * itemStride,
          animated: false,
        });
      },
    }),
    [itemStride],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<RoomWithStatus> | null | undefined, index: number) => ({
      length: layout.cardWidth,
      offset: tvSafeArea.horizontal + itemStride * index,
      index,
    }),
    [itemStride, layout.cardWidth],
  );

  const renderCard = useCallback(
    ({ item: { room, liveStatus }, index }: ListRenderItemInfo<RoomWithStatus>) => (
      <RoomCard
        room={room}
        index={index}
        width={layout.cardWidth}
        liveStatus={liveStatus}
        isFavourite={favouriteUsernames.has(room.username)}
        hasTVPreferredFocus={index === preferredFocusIndex}
        onPress={onRoomPress}
        onLongPress={onRoomLongPress}
        onFocus={onRoomFocus}
        onBlur={onRoomBlur}
      />
    ),
    [
      favouriteUsernames,
      layout.cardWidth,
      onRoomBlur,
      onRoomFocus,
      onRoomLongPress,
      onRoomPress,
      preferredFocusIndex,
    ],
  );

  return (
    <FocusRow style={styles.section}>
      <AppText variant="heading" style={styles.title}>
        {title} <AppText tone="muted">· {countText}</AppText>
      </AppText>

      <FlatList
        ref={listRef}
        horizontal
        data={savedRooms}
        renderItem={renderCard}
        // Keyed by slot, like the grid: removing a favourite shifts the cards along instead of
        // unmounting the focused native view (which would send focus to the top of the screen).
        keyExtractor={(_, index) => `slot-${index}`}
        getItemLayout={getItemLayout}
        style={styles.list}
        contentContainerStyle={[styles.listContent, { columnGap: layout.gap }]}
        showsHorizontalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={5}
        removeClippedSubviews={false}
        extraData={preferredFocusIndex}
      />
    </FocusRow>
  );
};
