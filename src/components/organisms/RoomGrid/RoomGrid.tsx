import { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';

import { RoomGridRow } from '@/components/organisms/RoomGridRow';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { chunkIntoRows, getRowIndexForItem } from '@/features/rooms/model/gridRows';
import { createRenderedRows } from '@/features/rooms/model/renderedRows';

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
  const [renderedRows] = useState(createRenderedRows);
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
    ({ item: row }: ListRenderItemInfo<GridRow<Room>>) => (
      <RoomGridRow
        row={row}
        renderedRows={renderedRows}
        preferredFocusIndex={preferredFocusIndex}
        onRoomPress={onRoomPress}
        onRoomLongPress={onRoomLongPress}
        onRoomFocus={onRoomFocus}
        onRoomBlur={onRoomBlur}
      />
    ),
    [onRoomBlur, onRoomFocus, onRoomLongPress, onRoomPress, preferredFocusIndex, renderedRows],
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
