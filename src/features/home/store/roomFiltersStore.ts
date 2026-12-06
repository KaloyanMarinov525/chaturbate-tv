import { create } from 'zustand';

import { DEFAULT_ROOM_FILTERS } from '@/features/rooms/model/selectors.constants';

import type { RoomFiltersState } from './roomFiltersStore.types';

/** Home's gender, tag and sort filters; the filter bar, grid and placeholder each read them. */
export const useRoomFiltersStore = create<RoomFiltersState>()((setState) => ({
  filters: DEFAULT_ROOM_FILTERS,

  setGender: (gender) => {
    setState((state) => ({ filters: { ...state.filters, gender } }));
  },

  setSort: (sort) => {
    setState((state) => ({ filters: { ...state.filters, sort } }));
  },

  toggleTag: (tag) => {
    setState((state) => ({
      filters: { ...state.filters, tag: state.filters.tag === tag ? null : tag },
    }));
  },

  clearTag: () => {
    setState((state) => ({ filters: { ...state.filters, tag: null } }));
  },

  reset: () => {
    setState({ filters: DEFAULT_ROOM_FILTERS });
  },
}));
