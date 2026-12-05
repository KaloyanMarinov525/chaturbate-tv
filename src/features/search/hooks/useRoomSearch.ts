import { useMemo } from 'react';

import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { isUsernameLikeQuery, parseSearchQuery, searchRooms } from '../../rooms/model/selectors';

import type { Room } from '../../rooms/model/room';

export const SEARCH_DEBOUNCE_MS = 250;

export interface RoomSearch {
  /** The query the results belong to (lags typing by the debounce). */
  settledQuery: string;
  results: Room[];
  resultUsernames: string[];
  /** A username-like query with no exact live match: offer to open that room by name. */
  usernameToOpen: string | null;
}

export function useRoomSearch(rawQuery: string, rooms: readonly Room[] | undefined): RoomSearch {
  const settledQuery = useDebouncedValue(rawQuery, SEARCH_DEBOUNCE_MS);

  const results = useMemo(() => searchRooms(rooms ?? [], settledQuery), [rooms, settledQuery]);
  const resultUsernames = useMemo(() => results.map((room) => room.username), [results]);

  const usernameToOpen = useMemo(() => {
    if (!isUsernameLikeQuery(settledQuery)) {
      return null;
    }

    const { text } = parseSearchQuery(settledQuery);

    return resultUsernames.includes(text) ? null : text;
  }, [resultUsernames, settledQuery]);

  return { settledQuery, results, resultUsernames, usernameToOpen };
}
