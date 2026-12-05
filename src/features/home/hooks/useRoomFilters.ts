import { useCallback, useMemo, useState } from 'react';

import { DEFAULT_ROOM_FILTERS } from '@/features/rooms/model/selectors';

import type { GenderFilter, RoomFilters, RoomSort } from '@/features/rooms/model/selectors';

export interface RoomFiltersController {
  filters: RoomFilters;
  isDefault: boolean;
  setGender: (gender: GenderFilter) => void;
  setSort: (sort: RoomSort) => void;
  /** Selecting the active tag again clears it. */
  toggleTag: (tag: string) => void;
  clearTag: () => void;
  reset: () => void;
}

export function useRoomFilters(): RoomFiltersController {
  const [filters, setFilters] = useState<RoomFilters>(DEFAULT_ROOM_FILTERS);

  const setGender = useCallback((gender: GenderFilter) => {
    setFilters((current) => ({ ...current, gender }));
  }, []);

  const setSort = useCallback((sort: RoomSort) => {
    setFilters((current) => ({ ...current, sort }));
  }, []);

  const toggleTag = useCallback((tag: string) => {
    setFilters((current) => ({ ...current, tag: current.tag === tag ? null : tag }));
  }, []);

  const clearTag = useCallback(() => {
    setFilters((current) => ({ ...current, tag: null }));
  }, []);

  const reset = useCallback(() => {
    setFilters(DEFAULT_ROOM_FILTERS);
  }, []);

  const isDefault =
    filters.gender === DEFAULT_ROOM_FILTERS.gender &&
    filters.tag === DEFAULT_ROOM_FILTERS.tag &&
    filters.sort === DEFAULT_ROOM_FILTERS.sort;

  return useMemo(
    () => ({ filters, isDefault, setGender, setSort, toggleTag, clearTag, reset }),
    [clearTag, filters, isDefault, reset, setGender, setSort, toggleTag],
  );
}
