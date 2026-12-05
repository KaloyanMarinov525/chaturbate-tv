import { useEffect, useMemo } from 'react';

import { refreshEntriesFromFeed, toLibraryRooms } from '../model/libraryLists';
import { favouritesList, recentsList } from '../store/libraryStores';

import { useFavouriteEntries, useFavouriteUsernames, useRecentEntries } from './useLibrary';

import type { Room } from '../../rooms/model/room';
import type { LibraryRoom } from '../model/libraryLists';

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
