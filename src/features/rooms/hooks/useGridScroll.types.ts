import type { LayoutChangeEvent } from 'react-native';

/** What the hook needs from the scroller around the grid (ScreenScroll's handle has it). */
export interface PositionScroller {
  scrollToPosition: (position: number) => void;
}

export interface GridScroll {
  /** Pass to RoomGrid's onLayout. */
  handleGridLayout: (event: LayoutChangeEvent) => void;
  /** Scrolls the screen to the row that holds this card. */
  scrollToGridItem: (itemIndex: number) => void;
}
