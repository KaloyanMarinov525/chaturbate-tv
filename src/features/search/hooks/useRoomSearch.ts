import { useMemo } from 'react';
import { useDebounce } from 'use-debounce';

import { useCachedRoomsSnapshot } from '@/features/rooms/hooks/useCachedRoomsSnapshot';
import { EMPTY_ROOMS } from '@/features/rooms/model/room.constants';
import {
  isUsernameLikeQuery,
  parseSearchQuery,
  searchRooms,
} from '@/features/rooms/model/selectors';

import { SEARCH_DEBOUNCE_MS } from './useRoomSearch.constants';

import type { RoomSearch } from './useRoomSearch.types';

/** Searches the cached snapshot (Search never downloads it itself) as the query settles. */
export const useRoomSearch = (rawQuery: string): RoomSearch => {
  const { data: snapshot } = useCachedRoomsSnapshot();
  const [settledQuery] = useDebounce(rawQuery, SEARCH_DEBOUNCE_MS);

  const results = useMemo(
    () => searchRooms(snapshot?.rooms ?? EMPTY_ROOMS, settledQuery),
    [settledQuery, snapshot],
  );
  const resultUsernames = useMemo(() => results.map((room) => room.username), [results]);

  const usernameToOpen = useMemo(() => {
    if (!isUsernameLikeQuery(settledQuery)) {
      return null;
    }

    const { text } = parseSearchQuery(settledQuery);

    return resultUsernames.includes(text) ? null : text;
  }, [resultUsernames, settledQuery]);

  return { settledQuery, results, resultUsernames, usernameToOpen };
};
