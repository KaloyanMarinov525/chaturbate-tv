import { useCallback, useImperativeHandle, useRef } from 'react';
import { FlatList } from 'react-native';

import {
  CONTENT_PADDING_TOP,
  FOCUS_EDGE_SPACE,
  NO_ITEMS,
  SCROLL_SAMPLE_INTERVAL_MS,
  SNAP_TO_ALIGNMENT,
  SNAP_TO_TOP_DISTANCE,
  TOP_MARGIN_WHEN_SCROLLING,
} from './ScreenScroll.constants';
import { styles } from './ScreenScroll.styles';

import type { ScreenScrollHandle, ScreenScrollProps } from './ScreenScroll.types';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/** Distance to scroll so that `position` sits just below the top edge. */
function getOffsetForPosition(position: number): number {
  return Math.max(0, CONTENT_PADDING_TOP + position - TOP_MARGIN_WHEN_SCROLLING);
}

/**
 * Scrolls a screen's sections as one, so D-pad Up/Down flows between them; two vertical scrollers
 * would trap focus. It is a FlatList, not a ScrollView, because a vertical list among the sections
 * (RoomGrid) then follows this one's scrolling and still renders only the rows near the screen.
 * The sections are its footer, not its header: only a footer that changes height makes React Native
 * measure again where such a list starts (a favourites row appearing above the grid moves it).
 */
export const ScreenScroll = ({ ref, children }: ScreenScrollProps) => {
  const listRef = useRef<FlatList<never>>(null);
  const scrollOffsetRef = useRef(0);

  useImperativeHandle(
    ref,
    (): ScreenScrollHandle => ({
      scrollToPosition: (position) => {
        listRef.current?.scrollToOffset({
          offset: getOffsetForPosition(position),
          animated: false,
        });
      },
      scrollToTop: () => {
        listRef.current?.scrollToOffset({ offset: 0, animated: false });
      },
      getScrollOffset: () => scrollOffsetRef.current,
      revealSection: (sectionTop) => {
        const sectionOffset = getOffsetForPosition(sectionTop);
        const targetOffset = sectionOffset <= SNAP_TO_TOP_DISTANCE ? 0 : sectionOffset;

        if (targetOffset < scrollOffsetRef.current) {
          listRef.current?.scrollToOffset({ offset: targetOffset, animated: true });
        }
      },
    }),
    [],
  );

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  return (
    <FlatList
      ref={listRef}
      data={NO_ITEMS}
      ListFooterComponent={<>{children}</>}
      contentContainerStyle={styles.content}
      removeClippedSubviews={false}
      showsVerticalScrollIndicator={false}
      fadingEdgeLength={FOCUS_EDGE_SPACE}
      snapToAlignment={SNAP_TO_ALIGNMENT}
      onScroll={handleScroll}
      scrollEventThrottle={SCROLL_SAMPLE_INTERVAL_MS}
    />
  );
};
