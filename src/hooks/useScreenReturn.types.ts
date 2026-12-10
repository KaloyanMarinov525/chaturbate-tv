export interface UseScreenReturnOptions {
  /** Runs each time the screen is back on top of the stack, and when it first shows. */
  onReturn: () => void;
  /**
   * Runs after `onReturn`, once the screen has also finished appearing. Until then the system may
   * still move focus by itself.
   */
  onSettled: () => void;
}
