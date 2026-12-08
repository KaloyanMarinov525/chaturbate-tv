import { useCallback, useImperativeHandle, useMemo, useRef } from 'react';
import { FlatList, View } from 'react-native';

import { FocusRow } from '@/components/atoms/FocusRow';
import { RoomCard } from '@/components/molecules/RoomCard';
import { useFavouriteUsernames } from '@/features/library/hooks/useLibrary';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { chunkIntoRows, getRowIndexForItem } from '@/features/rooms/model/gridRows';
import { IS_TVOS } from '@/theme/platform.constants';

import { styles } from './RoomGrid.styles';

import type { RoomGridHandle, RoomGridProps } from './RoomGrid.types';
import type { GridRow } from '@/features/rooms/model/gridRows.types';
import type { Room } from '@/features/rooms/model/room.types';
import type { LayoutChangeEvent, ListRenderItemInfo } from 'react-native';

/**
 * Rooms as a grid of cards. It does not scroll by itself: place it directly in a ScreenScroll, next
 * to whatever the screen shows above it, and only the rows near the screen are rendered.
 */
export const RoomGrid = ({
  ref,
  rooms,
  preferredFocusIndex,
  onRoomPress,
  onRoomLongPress,
  onRoomFocus,
  onRoomBlur,
}: RoomGridProps) => {
  const layout = useCardGridLayout();
  const favouriteUsernames = useFavouriteUsernames();
  const gridTopRef = useRef(0);
  const rows = useMemo(() => chunkIntoRows(rooms, layout.columnCount), [layout.columnCount, rooms]);

  useImperativeHandle(
    ref,
    (): RoomGridHandle => ({
      getItemTop: (itemIndex) =>
        gridTopRef.current + getRowIndexForItem(itemIndex, layout.columnCount) * layout.rowHeight,
    }),
    [layout.columnCount, layout.rowHeight],
  );

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    gridTopRef.current = event.nativeEvent.layout.y;
  }, []);

  // Every row has the same height, so the list never has to measure cells (fast jumps for restore).
  const getItemLayout = useCallback(
    (_: ArrayLike<GridRow<Room>> | null | undefined, rowIndex: number) => ({
      length: layout.rowHeight,
      offset: layout.rowHeight * rowIndex,
      index: rowIndex,
    }),
    [layout.rowHeight],
  );

  const renderRow = useCallback(
    ({ item: row }: ListRenderItemInfo<GridRow<Room>>) => {
      const cards = row.items.map((room, columnIndex) => {
        const itemIndex = row.firstItemIndex + columnIndex;

        return (
          <RoomCard
            // Slots are keyed by column, not username: a background refresh then updates the
            // existing native view instead of remounting it, so the focused card keeps focus.
            key={`slot-${columnIndex}`}
            room={room}
            index={itemIndex}
            width={layout.cardWidth}
            isFavourite={favouriteUsernames.has(room.username)}
            hasTVPreferredFocus={itemIndex === preferredFocusIndex}
            onPress={onRoomPress}
            onLongPress={onRoomLongPress}
            onFocus={onRoomFocus}
            onBlur={onRoomBlur}
          />
        );
      });
      // On tvOS, Down from a column past the end of a short last row goes to its last card.
      const needsRowEnd = IS_TVOS && cards.length < layout.columnCount;

      return (
        <View style={[styles.row, { gap: layout.gap, height: layout.rowHeight }]}>
          {needsRowEnd ? cards.slice(0, -1) : cards}
          {needsRowEnd ? <FocusRow style={styles.rowEnd}>{cards.at(-1)}</FocusRow> : null}
        </View>
      );
    },
    [
      favouriteUsernames,
      layout.cardWidth,
      layout.columnCount,
      layout.gap,
      layout.rowHeight,
      onRoomBlur,
      onRoomFocus,
      onRoomLongPress,
      onRoomPress,
      preferredFocusIndex,
    ],
  );

  return (
    <View onLayout={handleLayout}>
      <FlatList
        data={rows}
        renderItem={renderRow}
        keyExtractor={(row) => `row-${row.rowIndex}`}
        getItemLayout={getItemLayout}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={7}
        removeClippedSubviews={false}
        extraData={preferredFocusIndex}
      />
    </View>
  );
};
