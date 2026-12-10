import type { RefObject } from 'react';

export interface UseFocusAfterShrinkOptions {
  itemCount: number;
  /** The list's focused card; cleared when the list empties under it. */
  focusedIndexRef: RefObject<number | null>;
  /** Asks the card at `index` to take focus. */
  requestFocus: (index: number) => void;
  onNoCardToFocus?: () => void;
}
