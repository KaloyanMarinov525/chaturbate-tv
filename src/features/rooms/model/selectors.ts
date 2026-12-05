import { normalizeUsername } from './room';

import type { Room, RoomGender } from './room';

export type GenderFilter = 'all' | RoomGender;

/** `featured` keeps the feed's own ranking. */
export type RoomSort = 'featured' | 'most-viewers' | 'just-started';

export interface RoomFilters {
  gender: GenderFilter;
  tag: string | null;
  sort: RoomSort;
}

export const DEFAULT_ROOM_FILTERS: RoomFilters = { gender: 'all', tag: null, sort: 'featured' };

export function matchesGender(room: Room, gender: GenderFilter): boolean {
  return gender === 'all' || room.gender === gender;
}

export function matchesTag(room: Room, tag: string | null): boolean {
  return tag === null || room.tags.includes(tag);
}

export function sortRooms(rooms: readonly Room[], sort: RoomSort): Room[] {
  const sortedRooms = [...rooms];

  switch (sort) {
    case 'featured':
      return sortedRooms;
    case 'most-viewers':
      return sortedRooms.sort((first, second) => second.viewerCount - first.viewerCount);
    case 'just-started':
      return sortedRooms.sort((first, second) => first.secondsOnline - second.secondsOnline);
  }
}

export function applyRoomFilters(rooms: readonly Room[], filters: RoomFilters): Room[] {
  const matchingRooms = rooms.filter(
    (room) => matchesGender(room, filters.gender) && matchesTag(room, filters.tag),
  );

  return sortRooms(matchingRooms, filters.sort);
}

/** Most frequent tags across the given rooms; ties break alphabetically for a stable chip order. */
export function selectPopularTags(rooms: readonly Room[], limit: number): string[] {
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
}

export interface ParsedSearchQuery {
  /** Normalised text without a leading `#`. Empty when there is nothing to search for. */
  text: string;
  /** True when the query started with `#`: only tags are matched. */
  isTagOnly: boolean;
}

export function parseSearchQuery(rawQuery: string): ParsedSearchQuery {
  const trimmedQuery = rawQuery.trim().toLowerCase();
  const isTagOnly = trimmedQuery.startsWith('#');
  const text = (isTagOnly ? trimmedQuery.slice(1) : trimmedQuery).trim();

  return { text, isTagOnly };
}

// Lower rank = better match.
const SEARCH_RANK = {
  exactUsername: 0,
  usernamePrefix: 1,
  nameContains: 2,
  exactTag: 3,
  tagPrefix: 4,
} as const;

function rankRoomForQuery(room: Room, query: ParsedSearchQuery): number | null {
  if (!query.isTagOnly) {
    if (room.username === query.text) {
      return SEARCH_RANK.exactUsername;
    }

    if (room.username.startsWith(query.text)) {
      return SEARCH_RANK.usernamePrefix;
    }

    if (room.username.includes(query.text) || room.displayName.toLowerCase().includes(query.text)) {
      return SEARCH_RANK.nameContains;
    }
  }

  if (room.tags.includes(query.text)) {
    return SEARCH_RANK.exactTag;
  }

  if (room.tags.some((tag) => tag.startsWith(query.text))) {
    return SEARCH_RANK.tagPrefix;
  }

  return null;
}

/**
 * Username / display-name / tag search over a snapshot. `#tag` searches tags only.
 * Results are ordered by match quality, then by viewer count.
 */
export function searchRooms(rooms: readonly Room[], rawQuery: string, limit = 200): Room[] {
  const query = parseSearchQuery(rawQuery);

  if (query.text.length === 0) {
    return [];
  }

  const rankedRooms: { room: Room; rank: number }[] = [];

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
}

/** True when the query looks like a plain username (no `#`, no spaces). */
export function isUsernameLikeQuery(rawQuery: string): boolean {
  const query = parseSearchQuery(rawQuery);

  return !query.isTagOnly && /^[a-z0-9_]{2,}$/.test(query.text);
}

export function buildRoomIndex(rooms: readonly Room[]): ReadonlyMap<string, Room> {
  return new Map(rooms.map((room) => [room.username, room]));
}

export function isRoomOnline(roomIndex: ReadonlyMap<string, Room>, username: string): boolean {
  return roomIndex.has(normalizeUsername(username));
}
