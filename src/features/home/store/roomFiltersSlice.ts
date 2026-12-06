import { createSlice } from '@reduxjs/toolkit';

import { DEFAULT_ROOM_FILTERS } from '@/features/rooms/model/selectors.constants';

import type { RoomFiltersState } from './roomFiltersSlice.types';
import type { GenderFilter, RoomSort } from '@/features/rooms/model/selectors.types';
import type { PayloadAction } from '@reduxjs/toolkit';

const initialState: RoomFiltersState = { filters: DEFAULT_ROOM_FILTERS };

/** Home's gender, tag and sort filters. */
export const roomFiltersSlice = createSlice({
  name: 'roomFilters',
  initialState,
  reducers: {
    genderChanged: (state, action: PayloadAction<GenderFilter>) => {
      state.filters.gender = action.payload;
    },
    sortChanged: (state, action: PayloadAction<RoomSort>) => {
      state.filters.sort = action.payload;
    },
    /** Selecting the active tag again clears it. */
    tagToggled: (state, action: PayloadAction<string>) => {
      state.filters.tag = state.filters.tag === action.payload ? null : action.payload;
    },
    tagCleared: (state) => {
      state.filters.tag = null;
    },
    filtersReset: (state) => {
      state.filters = DEFAULT_ROOM_FILTERS;
    },
  },
  selectors: {
    selectRoomFilters: (state) => state.filters,
    selectGenderFilter: (state) => state.filters.gender,
    selectTagFilter: (state) => state.filters.tag,
  },
});

export const { genderChanged, sortChanged, tagToggled, tagCleared, filtersReset } =
  roomFiltersSlice.actions;

export const { selectRoomFilters, selectGenderFilter, selectTagFilter } =
  roomFiltersSlice.selectors;
