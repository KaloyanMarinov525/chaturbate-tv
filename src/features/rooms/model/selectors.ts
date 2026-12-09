import { normalizeUsername } from './room';
import { DEFAULT_ROOM_FILTERS, SEARCH_RANK } from './selectors.constants';

import type { Room } from './room.types';
import type {
  GenderFilter,
  ParsedSearchQuery,
  RankedRoom,
  RoomFilters,
  RoomSort,
} from './selectors.types';

export const areDefaultRoomFilters = (filters: RoomFilters): boolean => {
  return (
    filters.gender === DEFAULT_ROOM_FILTERS.gender &&
    filters.tag === DEFAULT_ROOM_FILTERS.tag &&
    filters.sort === DEFAULT_ROOM_FILTERS.sort
  );
};

export const matchesGender = (room: Room, gender: GenderFilter): boolean => {
  return gender === 'all' || room.gender === gender;
};

export const matchesTag = (room: Room, tag: string | null): boolean => {
  return tag === null || room.tags.includes(tag);
};

export const sortRooms = (rooms: readonly Room[], sort: RoomSort): Room[] => {
  const sortedRooms = [...rooms];

  switch (sort) {
    case 'featured':
      return sortedRooms;
    case 'most-viewers':
      return sortedRooms.sort((first, second) => second.viewerCount - first.viewerCount);
    case 'just-started':
      return sortedRooms.sort((first, second) => first.secondsOnline - second.secondsOnline);
  }
};

export const applyRoomFilters = (rooms: readonly Room[], filters: RoomFilters): Room[] => {
  const matchingRooms = rooms.filter(
    (room) => matchesGender(room, filters.gender) && matchesTag(room, filters.tag),
  );

  return sortRooms(matchingRooms, filters.sort);
};

/** Most frequent tags across the given rooms; ties break alphabetically for a stable chip order. */
export const selectPopularTags = (rooms: readonly Room[], limit: number): string[] => {
  const roomCountByTag = new Map<string, number>();

  for (const room of rooms) {
    for (const tag of room.tags) {
      roomCountByTag.set(tag, (roomCountByTag.get(tag) ?? 0) + 1);
    }
  }

  return [...roomCountByTag.entries()]
    .sort(
      ([firstTag, firstCount], [secondTag, secondCount]) =>
        secondCount - firstCount || firstTag.localeCompare(secondTag),
    )
    .slice(0, limit)
    .map(([tag]) => tag);
};

export const parseSearchQuery = (rawQuery: string): ParsedSearchQuery => {
  const trimmedQuery = rawQuery.trim().toLowerCase();
  const isTagOnly = trimmedQuery.startsWith('#');
  const text = (isTagOnly ? trimmedQuery.slice(1) : trimmedQuery).trim();

  return { text, isTagOnly };
};

const rankRoomForQuery = (room: Room, query: ParsedSearchQuery): number | null => {
  if (!query.isTagOnly) {
    if (room.username === query.text) {
      return SEARCH_RANK.exactUsername;
    }

    if (room.username.startsWith(query.text)) {
      return SEARCH_RANK.usernamePrefix;
    }

    if (room.username.includes(query.text)) {
      return SEARCH_RANK.usernameContains;
    }
  }

  if (room.tags.includes(query.text)) {
    return SEARCH_RANK.exactTag;
  }

  if (room.tags.some((tag) => tag.startsWith(query.text))) {
    return SEARCH_RANK.tagPrefix;
  }

  return null;
};

/**
 * Username / display-name / tag search over a snapshot. `#tag` searches tags only.
 * Results are ordered by match quality, then by viewer count.
 */
export const searchRooms = (rooms: readonly Room[], rawQuery: string, limit = 200): Room[] => {
  const query = parseSearchQuery(rawQuery);

  if (query.text.length === 0) {
    return [];
  }

  const rankedRooms: RankedRoom[] = [];

  for (const room of rooms) {
    const rank = rankRoomForQuery(room, query);

    if (rank !== null) {
      rankedRooms.push({ room, rank });
    }
  }

  return rankedRooms
    .sort(
      (first, second) =>
        first.rank - second.rank || second.room.viewerCount - first.room.viewerCount,
    )
    .slice(0, limit)
    .map((rankedRoom) => rankedRoom.room);
};

/** True when the query looks like a plain username (no `#`, no spaces). */
export const isUsernameLikeQuery = (rawQuery: string): boolean => {
  const query = parseSearchQuery(rawQuery);

  return !query.isTagOnly && /^[a-z0-9_]{2,}$/.test(query.text);
};

export const buildRoomIndex = (rooms: readonly Room[]): ReadonlyMap<string, Room> => {
  return new Map(rooms.map((room) => [room.username, room]));
};

export const isRoomOnline = (roomIndex: ReadonlyMap<string, Room>, username: string): boolean => {
  return roomIndex.has(normalizeUsername(username));
};
