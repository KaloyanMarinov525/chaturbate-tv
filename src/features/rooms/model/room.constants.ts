import type { Room } from './room.types';

/** One shared empty list, so "no snapshot yet" keeps a stable identity for memoised selectors. */
export const EMPTY_ROOMS: readonly Room[] = [];

export const ROOM_GENDERS = ['female', 'male', 'couple', 'trans'] as const;
