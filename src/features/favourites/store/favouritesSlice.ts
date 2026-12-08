import { createSlice } from '@reduxjs/toolkit';

import { toggleFavourite } from '@/features/favourites/model/favourites';

import type { SavedRoom } from '@/features/rooms/model/savedRoom.types';
import type { PayloadAction } from '@reduxjs/toolkit';

// The store is created with the list saved on the device (see store.ts); this is the fallback.
const initialState: readonly SavedRoom[] = [];

/** Favourite rooms, newest first; the store's listeners save them and keep thumbnails fresh. */
export const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    /** Adds the room at the front, or removes it when it is already a favourite. */
    favouriteToggled: (state, action: PayloadAction<SavedRoom>) =>
      toggleFavourite(state, action.payload),
    /** The same list with fresher feed data (thumbnails). */
    favouritesRefreshed: (_state, action: PayloadAction<readonly SavedRoom[]>) => action.payload,
  },
  selectors: {
    selectFavourites: (state) => state,
  },
});

export const { favouriteToggled, favouritesRefreshed } = favouritesSlice.actions;

export const { selectFavourites } = favouritesSlice.selectors;
