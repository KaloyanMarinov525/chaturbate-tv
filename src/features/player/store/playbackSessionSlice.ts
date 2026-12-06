import { createSlice } from '@reduxjs/toolkit';

import type { PlaybackSessionState, SessionStart } from './playbackSessionSlice.types';
import type { PayloadAction } from '@reduxjs/toolkit';

const initialState: PlaybackSessionState = {
  listId: null,
  queue: [],
  currentIndex: -1,
  focusRestoreTarget: null,
};

/** The playback queue (for Left/Right zapping) and where to put TV focus after the player. */
export const playbackSessionSlice = createSlice({
  name: 'playbackSession',
  initialState,
  reducers: {
    sessionStarted: (state, action: PayloadAction<SessionStart>) => {
      const { listId, usernames, index } = action.payload;
      const username = usernames[index];

      state.listId = listId;
      state.queue = [...usernames];
      state.currentIndex = index;
      state.focusRestoreTarget = username === undefined ? null : { listId, username, index };
    },
    /** Moves to `index` in the queue; ignored without a session or outside the queue. */
    roomZapped: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      const username = state.queue[index];

      if (state.listId === null || username === undefined) {
        return;
      }

      state.currentIndex = index;
      state.focusRestoreTarget = { listId: state.listId, username, index };
    },
    focusRestoreConsumed: (state) => {
      state.focusRestoreTarget = null;
    },
  },
  selectors: {
    selectPlaybackSession: (state) => state,
    selectFocusRestoreTarget: (state) => state.focusRestoreTarget,
    selectCurrentIndex: (state) => state.currentIndex,
    selectQueueLength: (state) => state.queue.length,
  },
});

export const { sessionStarted, roomZapped, focusRestoreConsumed } = playbackSessionSlice.actions;

export const {
  selectPlaybackSession,
  selectFocusRestoreTarget,
  selectCurrentIndex,
  selectQueueLength,
} = playbackSessionSlice.selectors;
