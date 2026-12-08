/** Which rows of a grid are rendered right now; the list drops those far from the screen. */
export interface RenderedRows {
  /** Marks a row as rendered, until the returned function is called. */
  add: (rowIndex: number) => () => void;
  /**
   * True for a rendered row when the one above it is not rendered, so that the nearest card above
   * is rows away.
   */
  startsAfterGap: (rowIndex: number) => boolean;
  /** Calls `listener` on every change, until the returned function is called. */
  subscribe: (listener: () => void) => () => void;
}
