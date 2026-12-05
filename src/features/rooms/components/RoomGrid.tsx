import { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { tvSafeArea } from '../../../ui/theme';
import { chunkIntoRows, getRowIndexForItem } from '../model/gridRows';

import { RoomCard } from './RoomCard';

import type { RoomCardCallback } from './RoomCard';
import type { CardGridLayout } from '../hooks/useCardGridLayout';
import type { GridRow } from '../model/gridRows';
import type { Room } from '../model/room';
import type { ReactElement, Ref } from 'react';
import type { LayoutChangeEvent, ListRenderItemInfo } from 'react-native';

export interface RoomGridHandle {
  /** Scrolls so the row holding `itemIndex` is visible (just below the top edge). */
  scrollToItem: (itemIndex: number) => void;
  scrollToTop: () => void;
}

export interface RoomGridProps {
  ref?: Ref<RoomGridHandle>;
  rooms: readonly Room[];
  layout: CardGridLayout;
  /** Rendered above the grid inside the same scroll view, so D-pad Up/Down flows between them. */
  header: ReactElement;
  /** Rendered below the header instead of cards (loading, error, empty). */
  placeholder?: ReactElement | null;
  preferredFocusIndex: number | null;
  favouriteUsernames: ReadonlySet<string>;
  onRoomPress: RoomCardCallback;
  onRoomLongPress?: RoomCardCallback;
  onRoomFocus?: RoomCardCallback;
}

const ROW_TOP_MARGIN_WHEN_SCROLLING = 24;
/** Cell offsets are measured from the content container's origin, which includes its padding. */
const CONTENT_PADDING_TOP = tvSafeArea.vertical;

export function RoomGrid({
  ref,
  rooms,
  layout,
  header,
  placeholder,
  preferredFocusIndex,
  favouriteUsernames,
  onRoomPress,
  onRoomLongPress,
  onRoomFocus,
}: RoomGridProps) {
  const listRef = useRef<FlatList<GridRow<Room>>>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const rows = useMemo(() => chunkIntoRows(rooms, layout.columnCount), [layout.columnCount, rooms]);

  useImperativeHandle(
    ref,
    () => ({
      scrollToItem: (itemIndex) => {
        const rowIndex = getRowIndexForItem(itemIndex, layout.columnCount);
        const offset =
          CONTENT_PADDING_TOP +
          headerHeight +
          rowIndex * layout.rowHeight -
          ROW_TOP_MARGIN_WHEN_SCROLLING;

        listRef.current?.scrollToOffset({ offset: Math.max(0, offset), animated: false });
      },
      scrollToTop: () => {
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
      },
    }),
    [headerHeight, layout.columnCount, layout.rowHeight],
  );

  const handleHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    const measuredHeight = Math.round(event.nativeEvent.layout.height);

    setHeaderHeight((previousHeight) =>
      previousHeight === measuredHeight ? previousHeight : measuredHeight,
    );
  }, []);

  // Every row has the same height, so the list never has to measure cells (fast jumps for restore).
  const getItemLayout = useCallback(
    (_: ArrayLike<GridRow<Room>> | null | undefined, rowIndex: number) => ({
      length: layout.rowHeight,
      offset: CONTENT_PADDING_TOP + headerHeight + layout.rowHeight * rowIndex,
      index: rowIndex,
    }),
    [headerHeight, layout.rowHeight],
  );

  const renderRow = useCallback(
    ({ item: row }: ListRenderItemInfo<GridRow<Room>>) => (
      <View style={[styles.row, { gap: layout.gap, height: layout.rowHeight }]}>
        {row.items.map((room, columnIndex) => {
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
            />
          );
        })}
      </View>
    ),
    [
      favouriteUsernames,
      layout.cardWidth,
      layout.gap,
      layout.rowHeight,
      onRoomFocus,
      onRoomLongPress,
      onRoomPress,
      preferredFocusIndex,
    ],
  );

  const listHeader = (
    <View onLayout={handleHeaderLayout}>
      {header}
      {placeholder}
    </View>
  );

  return (
    <FlatList
      ref={listRef}
      data={placeholder ? [] : rows}
      renderItem={renderRow}
      keyExtractor={(row) => `row-${row.rowIndex}`}
      getItemLayout={getItemLayout}
      ListHeaderComponent={listHeader}
      contentContainerStyle={styles.content}
      initialNumToRender={4}
      maxToRenderPerBatch={4}
      windowSize={7}
      removeClippedSubviews={false}
      showsVerticalScrollIndicator={false}
      extraData={preferredFocusIndex}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tvSafeArea.horizontal,
    paddingTop: CONTENT_PADDING_TOP,
    paddingBottom: tvSafeArea.vertical * 3,
  },
  row: {
    flexDirection: 'row',
  },
});
