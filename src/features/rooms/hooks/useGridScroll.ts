import { useCallback, useRef } from 'react';

import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { getRowIndexForItem } from '@/features/rooms/model/gridRows';

import type { GridScroll, PositionScroller } from './useGridScroll.types';
import type { RefObject } from 'react';
import type { LayoutChangeEvent } from 'react-native';

/** Scrolls a screen to a card in its RoomGrid, which has no scrolling of its own. */
export function useGridScroll(scrollRef: RefObject<PositionScroller | null>): GridScroll {
  const { columnCount, rowHeight } = useCardGridLayout();
  // How far down the screen's content the grid starts, below the shelves, filters and title.
  const gridTopRef = useRef(0);

  const handleGridLayout = useCallback((event: LayoutChangeEvent) => {
    gridTopRef.current = event.nativeEvent.layout.y;
  }, []);

  const scrollToGridItem = useCallback(
    (itemIndex: number) => {
      const rowTop = getRowIndexForItem(itemIndex, columnCount) * rowHeight;

      scrollRef.current?.scrollToPosition(gridTopRef.current + rowTop);
    },
    [columnCount, rowHeight, scrollRef],
  );

  return { handleGridLayout, scrollToGridItem };
}
