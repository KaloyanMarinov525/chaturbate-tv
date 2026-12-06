import { createSelector } from '@reduxjs/toolkit';

import { rankFilterTags } from '@/features/home/model/filterTags';
import { applyRoomFilters } from '@/features/rooms/model/selectors';
import { selectSnapshotRooms } from '@/features/rooms/store/roomsSelectors';

import { FILTER_TAG_LIMIT } from './homeSelectors.constants';
import { selectGenderFilter, selectRoomFilters, selectTagFilter } from './roomFiltersSlice';

/** Snapshot rooms that pass Home's filters, in the chosen order (empty before the first load). */
export const selectVisibleRooms = createSelector(
  [selectSnapshotRooms, selectRoomFilters],
  applyRoomFilters,
);

export const selectVisibleUsernames = createSelector([selectVisibleRooms], (rooms) =>
  rooms.map((room) => room.username),
);

/** The filter bar's tag chips for the chosen gender, keeping the active tag. */
export const selectFilterTags = createSelector(
  [selectSnapshotRooms, selectGenderFilter, selectTagFilter],
  (rooms, gender, tag) => rankFilterTags(rooms, { gender, tag }, FILTER_TAG_LIMIT),
);
