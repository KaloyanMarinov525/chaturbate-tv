import { createSlice } from '@reduxjs/toolkit';

import { recordRecentEntry, toggleEntry } from '@/features/library/model/libraryLists';

import type { LibraryState } from './librarySlice.types';
import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';
import type { LibraryListId } from '@/features/library/model/libraryLists.types';
import type { PayloadAction } from '@reduxjs/toolkit';

// The store is created with the lists saved in MMKV (see libraryPersistence); this is the
// fallback for a store built without them.
const initialState: LibraryState = { favourites: [], recents: [] };

/** Favourites and recently watched rooms; saved to MMKV by the store's listener middleware. */
export const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {
    /** Adds the entry at the front of the favourites, or removes it when already there. */
    favouriteToggled: (state, action: PayloadAction<LibraryEntry>) => {
      state.favourites = toggleEntry(state.favourites, action.payload);
    },
    /** Moves (or adds) the entry to the front of the recents. */
    recentRecorded: (state, action: PayloadAction<LibraryEntry>) => {
      state.recents = recordRecentEntry(state.recents, action.payload);
    },
    /** Both lists with fresher feed data (thumbnails), computed by `syncLibraryWithFeed`. */
    entriesRefreshed: (_state, action: PayloadAction<LibraryState>) => action.payload,
  },
  selectors: {
    selectFavouriteEntries: (state) => state.favourites,
    selectLibraryEntries: (state, listId: LibraryListId) => state[listId],
  },
});

export const { favouriteToggled, recentRecorded, entriesRefreshed } = librarySlice.actions;

export const { selectFavouriteEntries, selectLibraryEntries } = librarySlice.selectors;
