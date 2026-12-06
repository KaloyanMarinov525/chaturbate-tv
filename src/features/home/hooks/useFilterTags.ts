import { useMemo } from 'react';

import { selectFilterTags } from '@/features/home/model/filterTags';
import { useRoomFiltersStore } from '@/features/home/store/roomFiltersStore';
import { useCachedRoomsSnapshot } from '@/features/rooms/hooks/useCachedRoomsSnapshot';
import { EMPTY_ROOMS } from '@/features/rooms/model/room.constants';

import { FILTER_TAG_LIMIT } from './useFilterTags.constants';

/** The filter bar's tag chips for the chosen gender, keeping the active tag. */
export function useFilterTags(): readonly string[] {
  const { data: snapshot } = useCachedRoomsSnapshot();
  const gender = useRoomFiltersStore((state) => state.filters.gender);
  const tag = useRoomFiltersStore((state) => state.filters.tag);

  return useMemo(
    () => selectFilterTags(snapshot?.rooms ?? EMPTY_ROOMS, { gender, tag }, FILTER_TAG_LIMIT),
    [gender, snapshot, tag],
  );
}
