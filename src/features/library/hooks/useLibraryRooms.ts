import { useEffect, useMemo } from 'react';

import { refreshEntriesFromFeed, toLibraryRooms } from '@/features/library/model/libraryLists';
import { favouritesList, recentsList } from '@/features/library/store/libraryStores';

import { useFavouriteEntries, useFavouriteUsernames, useRecentEntries } from './useLibrary';

import type { LibraryRoom } from '@/features/library/model/libraryLists';
import type { Room } from '@/features/rooms/model/room';

export interface LibraryRooms {
  favouriteRooms: readonly LibraryRoom[];
  recentRooms: readonly LibraryRoom[];
  favouriteUsernames: ReadonlySet<string>;
}

/**
 * Favourites and recents as card-ready rooms with live status from the feed (null before the
 * first snapshot). Each new snapshot also refreshes stored names and thumbnails.
 */
export function useLibraryRooms(roomIndex: ReadonlyMap<string, Room> | null): LibraryRooms {
  const favouriteEntries = useFavouriteEntries();
  const recentEntries = useRecentEntries();
  const favouriteUsernames = useFavouriteUsernames();

  useEffect(() => {
    if (roomIndex === null) {
      return;
    }

    favouritesList.update((entries) => refreshEntriesFromFeed(entries, roomIndex));
    recentsList.update((entries) => refreshEntriesFromFeed(entries, roomIndex));
  }, [roomIndex]);

  const favouriteRooms = useMemo(
    () => toLibraryRooms(favouriteEntries, roomIndex),
    [favouriteEntries, roomIndex],
  );
  const recentRooms = useMemo(
    () => toLibraryRooms(recentEntries, roomIndex),
    [recentEntries, roomIndex],
  );

  return { favouriteRooms, recentRooms, favouriteUsernames };
}
