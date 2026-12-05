import { create } from 'zustand';

import { getAdjacentIndex } from '@/features/player/model/playbackQueue';

import type {
  FocusRestoreTarget,
  RoomListId,
  ZapDirection,
} from '@/features/player/model/playbackQueue';

interface PlaybackSessionState {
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

export const usePlaybackSessionStore = create<PlaybackSessionState>()((setState, getState) => ({
  listId: null,
  queue: [],
  currentIndex: -1,
  focusRestoreTarget: null,

  startSession: (listId, usernames, index) => {
    const username = usernames[index];

    setState({
      listId,
      queue: [...usernames],
      currentIndex: index,
      focusRestoreTarget: username === undefined ? null : { listId, username, index },
    });
  },

  zap: (direction) => {
    const { listId, queue, currentIndex } = getState();
    const nextIndex = getAdjacentIndex(currentIndex, direction, queue.length);
    const username = queue[nextIndex];

    if (listId === null || username === undefined) {
      return null;
    }

    setState({
      currentIndex: nextIndex,
      focusRestoreTarget: { listId, username, index: nextIndex },
    });

    return username;
  },

  consumeFocusRestoreTarget: (listId) => {
    const { focusRestoreTarget } = getState();

    if (focusRestoreTarget?.listId !== listId) {
      return null;
    }

    setState({ focusRestoreTarget: null });

    return focusRestoreTarget;
  },
}));
