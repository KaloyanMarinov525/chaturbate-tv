import type { RoomListId } from '@/features/player/model/playbackQueue.types';
import type { ListFocusCoordination } from '@/features/rooms/hooks/useListFocus.types';

export interface ListSize {
  listId: RoomListId;
  count: number;
}

/** The focus props for one of the screen's lists: spread them into its `useListFocus`. */
export type FocusPropsFor = (listId: RoomListId) => ListFocusCoordination;

export interface InitialListFocus {
  focusPropsFor: FocusPropsFor;
  /**
   * True when no card has had focus yet and there is none to give it to (loading, error or empty
   * states): the screen should focus a button instead, so the remote has a visible target.
   */
  wantsFallbackFocus: boolean;
  /** Hands focus to the first list with cards again, e.g. on Back to top. */
  focusFirstList: () => void;
}
