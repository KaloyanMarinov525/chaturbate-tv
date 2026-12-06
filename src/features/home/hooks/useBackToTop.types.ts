export interface UseBackToTopOptions {
  getScrollOffset: () => number;
  /** Scrolls to the top and puts focus back where the screen starts (first card of the first row). */
  returnToTop: () => void;
}
