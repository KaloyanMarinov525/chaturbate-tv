import { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';

import { FocusRow } from '@/components/atoms/FocusRow';
import { RoomCard } from '@/components/molecules/RoomCard';
import { SectionTitle } from '@/components/molecules/SectionTitle';
import { useFavouriteUsernames } from '@/features/library/hooks/useLibrary';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { chunkIntoRows, getRowIndexForItem } from '@/features/rooms/model/gridRows';
import { IS_TVOS } from '@/theme/platform.constants';

import {
  CONTENT_PADDING_TOP,
  FOCUS_EDGE_SPACE,
  ROW_TOP_MARGIN_WHEN_SCROLLING,
  SCROLL_SAMPLE_INTERVAL_MS,
  SNAP_TO_TOP_DISTANCE,
} from './RoomGrid.constants';
import { styles } from './RoomGrid.styles';

import type { RoomGridProps } from './RoomGrid.types';
import type { GridRow } from '@/features/rooms/model/gridRows.types';
import type { Room } from '@/features/rooms/model/room.types';
import type {
  LayoutChangeEvent,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';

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
  const favouriteUsernames = useFavouriteUsernames();
  const listRef = useRef<FlatList<GridRow<Room>>>(null);
  const scrollOffsetRef = useRef(0);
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
      onScroll={handleScroll}
      scrollEventThrottle={SCROLL_SAMPLE_INTERVAL_MS}
      extraData={preferredFocusIndex}
    />
  );
};
