import type { ReactNode, Ref } from 'react';

/** Positions are in dp from the top of the first section, as a section's own `onLayout` gives them. */
export interface ScreenScrollHandle {
  /** Jumps, without animation, so that `position` is just below the top edge. */
  scrollToPosition: (position: number) => void;
  /** Jumps to the top without animation (TV focus then settles on a visible card). */
  scrollToTop: () => void;
  /** Current vertical scroll offset in dp (sampled, at most SCROLL_SAMPLE_INTERVAL_MS old). */
  getScrollOffset: () => number;
  /**
   * Scrolls up when the section starting at `sectionTop` is cut off at the top, e.g. so a row's
   * title shows when focus moves up into it. Android already scrolls the focused card itself into
   * view, so scrolling down is never needed here.
   */
  revealSection: (sectionTop: number) => void;
}

export interface ScreenScrollProps {
  ref?: Ref<ScreenScrollHandle>;
  /** The screen's sections, top to bottom. */
  children: ReactNode;
}
