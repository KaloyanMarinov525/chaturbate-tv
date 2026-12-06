import type { RoomFilters } from './selectors.types';

export const DEFAULT_ROOM_FILTERS: RoomFilters = { gender: 'all', tag: null, sort: 'featured' };

// Lower rank = better match.
export const SEARCH_RANK = {
  exactUsername: 0,
  usernamePrefix: 1,
  usernameContains: 2,
  exactTag: 3,
  tagPrefix: 4,
} as const;
