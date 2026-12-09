import { matchesGender, selectPopularTags } from '@/features/rooms/model/selectors';

import type { Room } from '@/features/rooms/model/room.types';
import type { RoomFilters } from '@/features/rooms/model/selectors.types';

/**
 * Tag chips for the filter bar: the most used tags among rooms of the chosen gender, so the chips
 * stay relevant. The active tag is always kept, so it can be cleared after dropping out.
 */
export const rankFilterTags = (
  rooms: readonly Room[],
  filters: Pick<RoomFilters, 'gender' | 'tag'>,
  limit: number,
): string[] => {
  const roomsForGender = rooms.filter((room) => matchesGender(room, filters.gender));
  const rankedTags = selectPopularTags(roomsForGender, limit);

  if (filters.tag !== null && !rankedTags.includes(filters.tag)) {
    return [filters.tag, ...rankedTags.slice(0, limit - 1)];
  }

  return rankedTags;
};
