import { getAdjacentIndex } from '@/features/player/model/playbackQueue';

import {
  focusRestoreConsumed,
  roomZapped,
  selectFocusRestoreTarget,
  selectPlaybackSession,
} from './playbackSessionSlice';

import type {
  FocusRestoreTarget,
  RoomListId,
  ZapDirection,
} from '@/features/player/model/playbackQueue.types';
import type { AppThunk } from '@/store/store.types';

/** Moves to the adjacent room (wrapping) and returns its username, or null with no queue. */
export const zapInSession =
  (direction: ZapDirection): AppThunk<string | null> =>
  (dispatch, getState) => {
    const { listId, queue, currentIndex } = selectPlaybackSession(getState());
    const nextIndex = getAdjacentIndex(currentIndex, direction, queue.length);
    const username = queue[nextIndex];

    if (listId === null || username === undefined) {
      return null;
    }

    dispatch(roomZapped(nextIndex));

    return username;
  };

/** Hands a list screen the card to refocus after the player, once; null when it is for another. */
export const consumeFocusRestoreTarget =
  (listId: RoomListId): AppThunk<FocusRestoreTarget | null> =>
  (dispatch, getState) => {
    const target = selectFocusRestoreTarget(getState());

    if (target?.listId !== listId) {
      return null;
    }

    dispatch(focusRestoreConsumed());

    return target;
  };
