import { createSelector } from '@reduxjs/toolkit';

import { addLiveStatus } from '@/features/rooms/model/savedRoomList';
import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';

import { selectFavourites } from './favouritesSlice';

export const selectFavouriteUsernames = createSelector(
  [selectFavourites],
  (favourites): ReadonlySet<string> => new Set(favourites.map(({ username }) => username)),
);

/** Favourites as card-ready rooms, with live status from the snapshot (unknown before it loads). */
export const selectFavouriteRooms = createSelector(
  [selectFavourites, selectRoomIndex],
  addLiveStatus,
);
