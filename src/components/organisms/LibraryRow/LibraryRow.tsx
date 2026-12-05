import { useCallback, useImperativeHandle, useRef } from 'react';
import { FlatList, View } from 'react-native';

import { formatInteger } from '../../../shared/format';
import { tvSafeArea } from '../../../theme/theme';
import { AppText } from '../../atoms/AppText';
import { RoomCard } from '../../molecules/RoomCard';

import { styles } from './LibraryRow.styles';

import type { LibraryRowProps } from './LibraryRow.types';
import type { LibraryRoom } from '../../../features/library/model/libraryLists';
import type { ListRenderItemInfo } from 'react-native';

export const LibraryRow = ({
  ref,
  title,
  libraryRooms,
  layout,
  preferredFocusIndex,
  favouriteUsernames,
  onRoomPress,
  onRoomLongPress,
  onRoomFocus,
  onRoomBlur,
}: LibraryRowProps) => {
  const listRef = useRef<FlatList<LibraryRoom>>(null);
  const itemStride = layout.cardWidth + layout.gap;
  const liveCount = libraryRooms.filter(({ liveStatus }) => liveStatus === 'live').length;
  // Before the room list has loaded every status is 'unknown': "0 live" would be wrong.
  const isStatusKnown = libraryRooms.every(({ liveStatus }) => liveStatus !== 'unknown');
  const countText = isStatusKnown
    ? `${formatInteger(liveCount)} live of ${formatInteger(libraryRooms.length)}`
    : formatInteger(libraryRooms.length);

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
    (_: ArrayLike<LibraryRoom> | null | undefined, index: number) => ({
      length: layout.cardWidth,
      offset: tvSafeArea.horizontal + itemStride * index,
      index,
    }),
    [itemStride, layout.cardWidth],
  );

  const renderCard = useCallback(
    ({ item: { room, liveStatus }, index }: ListRenderItemInfo<LibraryRoom>) => (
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
    <View style={styles.section}>
      <AppText variant="heading" style={styles.title}>
        {title} <AppText tone="muted">· {countText}</AppText>
      </AppText>

      <FlatList
        ref={listRef}
        horizontal
        data={libraryRooms}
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
    </View>
  );
};
