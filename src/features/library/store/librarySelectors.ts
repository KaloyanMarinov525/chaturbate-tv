import { createSelector } from '@reduxjs/toolkit';

import { toLibraryRooms } from '@/features/library/model/libraryLists';
import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';

import { selectFavouriteEntries, selectLibraryEntries } from './librarySlice';

export const selectFavouriteUsernames = createSelector(
  [selectFavouriteEntries],
  (entries): ReadonlySet<string> => new Set(entries.map((entry) => entry.username)),
);

/**
 * One stored list as card-ready rooms, with live status from the snapshot (unknown before it
 * loads). Takes the list id: `selectLibraryRooms(state, 'favourites')`.
 */
export const selectLibraryRooms = createSelector(
  [selectLibraryEntries, selectRoomIndex],
  toLibraryRooms,
);
