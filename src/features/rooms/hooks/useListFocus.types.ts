import type { RoomListId } from '@/features/player/model/playbackQueue.types';
import type { Room } from '@/features/rooms/model/room.types';

/** How a screen shares focus between its lists; Home gets them from `useInitialListFocus`. */
export interface ListFocusCoordination {
  /** True for the one list whose first card should take focus when the screen first shows cards. */
  wantsInitialFocus: boolean;
  /** Called whenever a card in this list gains focus. */
  onCardFocus?: () => void;
  /**
   * Called when focus has to leave this list because it has no card for it: the player returned
   * to it after its last room went away, or it emptied while one of its cards had focus (e.g. the
   * last favourite was removed). The screen should hand focus to another list.
   */
  onNoCardToFocus?: () => void;
}

export interface UseListFocusOptions extends ListFocusCoordination {
  /** Names the list in the playback session, so focus comes back to it after the player. */
  listId: RoomListId;
  usernames: readonly string[];
  /** Brings the card into view before it is asked to take focus. */
  scrollToIndex: (index: number) => void;
}

export interface ListFocus {
  /** Index of the card that should take TV focus, or null to leave focus where it is. */
  preferredFocusIndex: number | null;
  /** Pass to every card's onFocus. */
  handleRoomFocus: (room: Room, index: number) => void;
  /** Pass to every card's onBlur. */
  handleRoomBlur: (room: Room, index: number) => void;
}
