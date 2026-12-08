import { createSlice } from '@reduxjs/toolkit';

import { recordRecent } from '@/features/recents/model/recents';

import type { SavedRoom } from '@/features/rooms/model/savedRoom.types';
import type { PayloadAction } from '@reduxjs/toolkit';

// The store is created with the list saved on the device (see store.ts); this is the fallback.
const initialState: readonly SavedRoom[] = [];

/** Recently watched rooms, newest first; the store's listeners save them and keep thumbnails fresh. */
export const recentsSlice = createSlice({
  name: 'recents',
  initialState,
  reducers: {
    /** Moves (or adds) the room to the front. */
    recentRecorded: (state, action: PayloadAction<SavedRoom>) =>
      recordRecent(state, action.payload),
    /** The same list with fresher feed data (thumbnails). */
    recentsRefreshed: (_state, action: PayloadAction<readonly SavedRoom[]>) => action.payload,
  },
  selectors: {
    selectRecents: (state) => state,
  },
});

export const { recentRecorded, recentsRefreshed } = recentsSlice.actions;

export const { selectRecents } = recentsSlice.selectors;
