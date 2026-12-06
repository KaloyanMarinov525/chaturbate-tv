import type { RoomListId } from '@/features/player/model/playbackQueue.types';
import type { Room } from '@/features/rooms/model/room.types';

export interface UseListFocusRestoreOptions {
  listId: RoomListId;
  usernames: readonly string[];
  /** Brings the item into view before it is asked to take focus. */
  scrollToIndex: (index: number) => void;
  /** True for the one list that should take focus when the screen first shows content. */
  wantsInitialFocus: boolean;
  /** Called whenever a card in this list gains focus (used to settle initial focus). */
  onCardFocus?: () => void;
  /**
   * Called when this list cannot keep or take focus because it is empty: the player returned to
   * it after its last room went away, or it emptied while one of its cards had focus (e.g. the
   * last favourite was removed). The screen should hand focus to another list.
   */
  onRequestFocusElsewhere?: () => void;
}

export interface ListFocusRestore {
  /** Index of the card that should take TV focus, or null to leave focus where it is. */
  preferredFocusIndex: number | null;
  /** Pass to every card's onFocus. */
  handleRoomFocus: (room: Room, index: number) => void;
  /** Pass to every card's onBlur. */
  handleRoomBlur: (room: Room, index: number) => void;
}
