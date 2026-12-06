import type { FocusRestoreTarget, RoomListId } from '@/features/player/model/playbackQueue.types';

export interface PlaybackSessionState {
  listId: RoomListId | null;
  /** Usernames of the list the player was opened from, frozen at open time. */
  queue: readonly string[];
  currentIndex: number;
  /** Consumed by the list screen when it regains focus, to restore TV focus to the right card. */
  focusRestoreTarget: FocusRestoreTarget | null;
}

/** Opening the player on room `index` of a list; the list becomes the queue. */
export interface SessionStart {
  listId: RoomListId;
  usernames: readonly string[];
  index: number;
}
