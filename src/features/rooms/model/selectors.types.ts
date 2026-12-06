import type { Room, RoomGender } from './room.types';

export type GenderFilter = 'all' | RoomGender;

/** `featured` keeps the feed's own ranking. */
export type RoomSort = 'featured' | 'most-viewers' | 'just-started';

export interface RoomFilters {
  gender: GenderFilter;
  tag: string | null;
  sort: RoomSort;
}

export interface ParsedSearchQuery {
  /** Normalised text without a leading `#`. Empty when there is nothing to search for. */
  text: string;
  /** True when the query started with `#`: only tags are matched. */
  isTagOnly: boolean;
}

/** A search match with its rank (lower is better) before results are sorted. */
export interface RankedRoom {
  room: Room;
  rank: number;
}
