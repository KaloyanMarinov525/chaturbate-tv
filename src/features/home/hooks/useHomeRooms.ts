import { useMemo } from 'react';

import {
  applyRoomFilters,
  buildRoomIndex,
  matchesGender,
  selectPopularTags,
} from '@/features/rooms/model/selectors';

import type { Room } from '@/features/rooms/model/room';
import type { RoomFilters } from '@/features/rooms/model/selectors';

export const POPULAR_TAG_LIMIT = 12;

export interface HomeRooms {
  visibleRooms: Room[];
  visibleUsernames: string[];
  popularTags: string[];
  roomIndex: ReadonlyMap<string, Room>;
}

const EMPTY_ROOMS: readonly Room[] = [];

/** Pure derivations of the snapshot for the Home screen, memoised per input. */
export function useHomeRooms(rooms: readonly Room[] | undefined, filters: RoomFilters): HomeRooms {
  const allRooms = rooms ?? EMPTY_ROOMS;

  const roomIndex = useMemo(() => buildRoomIndex(allRooms), [allRooms]);

  const visibleRooms = useMemo(() => applyRoomFilters(allRooms, filters), [allRooms, filters]);

  const visibleUsernames = useMemo(() => visibleRooms.map((room) => room.username), [visibleRooms]);

  // Tags are ranked within the chosen gender so the chips stay relevant; the active tag is
  // always kept so it can be cleared even when it drops out of the top list.
  const popularTags = useMemo(() => {
    const roomsForGender = allRooms.filter((room) => matchesGender(room, filters.gender));
    const rankedTags = selectPopularTags(roomsForGender, POPULAR_TAG_LIMIT);

    if (filters.tag !== null && !rankedTags.includes(filters.tag)) {
      return [filters.tag, ...rankedTags.slice(0, POPULAR_TAG_LIMIT - 1)];
    }

    return rankedTags;
  }, [allRooms, filters.gender, filters.tag]);

  return { visibleRooms, visibleUsernames, popularTags, roomIndex };
}
