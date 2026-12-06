import { create } from 'zustand';

import { getAdjacentIndex } from '@/features/player/model/playbackQueue';

import type { PlaybackSessionState } from './playbackSessionStore.types';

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
