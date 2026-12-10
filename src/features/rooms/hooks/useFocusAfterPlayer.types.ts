import type { RoomListId } from '@/features/player/model/playbackQueue.types';
import type { RefObject } from 'react';

export interface UseFocusAfterPlayerOptions {
  listId: RoomListId;
  usernames: readonly string[];
  scrollToIndex: (index: number) => void;
  /** The list's focused card; as the screen appears, the system refocuses the room opened. */
  focusedIndexRef: RefObject<number | null>;
  /** Asks the card at `index` to take focus. */
  requestFocus: (index: number) => void;
  onNoCardToFocus?: () => void;
}

export interface FocusAfterPlayer {
  /** Call whenever a card of the list gains focus. */
  handleCardFocus: (index: number) => void;
}
