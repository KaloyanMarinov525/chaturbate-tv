import { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';

import { SectionTitle } from '@/components/molecules/SectionTitle';
import { RoomGridRow } from '@/components/organisms/RoomGridRow';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { chunkIntoRows, getRowIndexForItem } from '@/features/rooms/model/gridRows';
import { createRenderedRows } from '@/features/rooms/model/renderedRows';

import {
  CONTENT_PADDING_TOP,
  FOCUS_EDGE_SPACE,
  ROW_TOP_MARGIN_WHEN_SCROLLING,
  SCROLL_SAMPLE_INTERVAL_MS,
  SNAP_TO_ALIGNMENT,
  SNAP_TO_TOP_DISTANCE,
} from './RoomGrid.constants';
import { styles } from './RoomGrid.styles';

import type { RoomGridHandle, RoomGridProps } from './RoomGrid.types';
import type { GridRow } from '@/features/rooms/model/gridRows.types';
import type { Room } from '@/features/rooms/model/room.types';
import type {
  LayoutChangeEvent,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';

/**
 * Rooms as a grid of cards, in one vertical list with what scrolls above them (`header`), so D-pad
 * Up/Down flows between them. Only the rows near the screen are rendered.
 */
export const RoomGrid = ({
  ref,
  rooms,
  header,
  title,
  titleHint,
  placeholder,
  preferredFocusIndex,
  onRoomPress,
  onRoomLongPress,
  onRoomFocus,
  onRoomBlur,
}: RoomGridProps) => {
  const layout = useCardGridLayout();
  const [renderedRows] = useState(createRenderedRows);
  const listRef = useRef<FlatList<GridRow<Room>>>(null);
  const scrollOffsetRef = useRef(0);
  const [headerHeight, setHeaderHeight] = useState(0);
  const rows = useMemo(() => chunkIntoRows(rooms, layout.columnCount), [layout.columnCount, rooms]);

  useImperativeHandle(
    ref,
    (): RoomGridHandle => ({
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
        listRef.current?.scrollToOffset({ offset: 0, animated: false });
      },
      getScrollOffset: () => scrollOffsetRef.current,
      revealHeaderSection: (sectionTop) => {
        const sectionOffset = CONTENT_PADDING_TOP + sectionTop - ROW_TOP_MARGIN_WHEN_SCROLLING;
        const targetOffset = sectionOffset <= SNAP_TO_TOP_DISTANCE ? 0 : sectionOffset;

        if (targetOffset < scrollOffsetRef.current) {
          listRef.current?.scrollToOffset({ offset: targetOffset, animated: true });
        }
      },
    }),
    [headerHeight, layout.columnCount, layout.rowHeight],
  );

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
  }, []);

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

  const listHeader = (
    <View onLayout={handleHeaderLayout}>
      {header}
      {rooms.length > 0 ? (
        <View style={styles.title}>
          <SectionTitle title={title} count={rooms.length} hint={titleHint} />
        </View>
      ) : null}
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
      fadingEdgeLength={FOCUS_EDGE_SPACE}
      snapToAlignment={SNAP_TO_ALIGNMENT}
      onScroll={handleScroll}
      scrollEventThrottle={SCROLL_SAMPLE_INTERVAL_MS}
      extraData={preferredFocusIndex}
    />
  );
};
