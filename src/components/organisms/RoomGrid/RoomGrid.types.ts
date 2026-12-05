import type { CardGridLayout } from '../../../features/rooms/hooks/useCardGridLayout';
import type { Room } from '../../../features/rooms/model/room';
import type { RoomCardCallback } from '../../molecules/RoomCard';
import type { ReactElement, Ref } from 'react';

export interface RoomGridHandle {
  /** Scrolls so the row holding `itemIndex` is visible (just below the top edge). */
  scrollToItem: (itemIndex: number) => void;
  /** Jumps to the top without animation (TV focus then settles on a visible card). */
  scrollToTop: () => void;
  /** Current vertical scroll offset in dp (sampled, at most SCROLL_SAMPLE_INTERVAL_MS old). */
  getScrollOffset: () => number;
  /**
   * Scrolls up when a header section starting at `sectionTop` (dp from the top of the header) is
   * cut off at the top, e.g. so a row's title shows when focus moves up into it. Android already
   * scrolls the focused card itself into view, so scrolling down is never needed here.
   */
  revealHeaderSection: (sectionTop: number) => void;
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
  onRoomBlur?: RoomCardCallback;
}
