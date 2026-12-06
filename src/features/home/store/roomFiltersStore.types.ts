import type { GenderFilter, RoomFilters, RoomSort } from '@/features/rooms/model/selectors.types';

export interface RoomFiltersState {
  filters: RoomFilters;
  setGender: (gender: GenderFilter) => void;
  setSort: (sort: RoomSort) => void;
  /** Selecting the active tag again clears it. */
  toggleTag: (tag: string) => void;
  clearTag: () => void;
  reset: () => void;
}
