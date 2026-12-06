import type {
  FocusRestoreTarget,
  RoomListId,
  ZapDirection,
} from '@/features/player/model/playbackQueue.types';

export interface PlaybackSessionState {
  listId: RoomListId | null;
  /** Usernames of the list the player was opened from, frozen at open time. */
  queue: readonly string[];
  currentIndex: number;
  /** Consumed by the list screen when it regains focus, to restore TV focus to the right card. */
  focusRestoreTarget: FocusRestoreTarget | null;
  startSession: (listId: RoomListId, usernames: readonly string[], index: number) => void;
  /** Moves to the adjacent room (wrapping) and returns its username, or null with no queue. */
  zap: (direction: ZapDirection) => string | null;
  consumeFocusRestoreTarget: (listId: RoomListId) => FocusRestoreTarget | null;
}
