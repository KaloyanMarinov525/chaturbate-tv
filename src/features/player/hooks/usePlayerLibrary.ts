import { useCallback, useEffect, useEffectEvent } from 'react';

import {
  recordRecentlyWatched,
  toggleFavouriteWithToast,
  useFavouriteUsernames,
} from '@/features/library/hooks/useLibrary';
import { createEntryForUsername, toLibraryEntry } from '@/features/library/model/libraryEntry';
import { normalizeUsername } from '@/features/rooms/model/room';

import { useRoomDetails } from './useRoomDetails';

import type { PlayerLibrary, UsePlayerLibraryOptions } from './usePlayerLibrary.types';
import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';
import type { Room } from '@/features/rooms/model/room.types';

function createEntry(username: string, room: Room | null): LibraryEntry {
  return room ? toLibraryEntry(room, Date.now()) : createEntryForUsername(username, Date.now());
}

/** Favourite toggle for the room on screen, and "recently watched" once playback starts. */
export function usePlayerLibrary({
  username,
  hasStartedPlaying,
  playbackKey,
}: UsePlayerLibraryOptions): PlayerLibrary {
  // Feed details when the room is in the snapshot (search can open rooms that are not).
  const room = useRoomDetails(username);
  const favouriteUsernames = useFavouriteUsernames();
  const isFavourite = favouriteUsernames.has(normalizeUsername(username));

  const toggleFavourite = useCallback(() => {
    toggleFavouriteWithToast(createEntry(username, room));
  }, [room, username]);

  const recordWatched = useEffectEvent(() => {
    recordRecentlyWatched(createEntry(username, room));
  });

  useEffect(() => {
    if (hasStartedPlaying) {
      recordWatched();
    }
  }, [hasStartedPlaying, playbackKey]);

  return { isFavourite, toggleFavourite };
}
