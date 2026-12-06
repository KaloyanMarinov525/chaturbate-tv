export interface OverlayVisibility {
  isVisible: boolean;
  /** Shows the overlay and restarts the hide timer. */
  reveal: () => void;
}
