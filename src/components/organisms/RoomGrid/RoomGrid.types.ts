import type { RoomCardCallback } from '@/components/molecules/RoomCard';
import type { Room } from '@/features/rooms/model/room.types';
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
  /**
   * Scrolls above the rooms inside the grid's own list (Home's shelves and filters), so D-pad
   * Up/Down flows between them; a separate list would trap vertical focus.
   */
  header?: ReactElement;
  /** Shown above the rooms with their count ("Live now · 6,941"); left out while there are none. */
  title: string;
  /** Right-aligned caption on the title row, e.g. a remote control tip. */
  titleHint?: string;
  /** Rendered below the header instead of cards (loading, error, empty). */
  placeholder?: ReactElement | null;
  preferredFocusIndex: number | null;
  onRoomPress: RoomCardCallback;
  onRoomLongPress?: RoomCardCallback;
  onRoomFocus?: RoomCardCallback;
  onRoomBlur?: RoomCardCallback;
}
