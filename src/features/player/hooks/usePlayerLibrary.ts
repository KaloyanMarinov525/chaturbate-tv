import { useCallback, useEffect, useEffectEvent } from 'react';

import {
  recordRecentlyWatched,
  toggleFavouriteWithToast,
  useFavouriteUsernames,
} from '@/features/library/hooks/useLibrary';
import { createEntryForUsername, toLibraryEntry } from '@/features/library/model/libraryEntry';
import { normalizeUsername } from '@/features/rooms/model/room';

import type { LibraryEntry } from '@/features/library/model/libraryEntry';
import type { Room } from '@/features/rooms/model/room';

export interface UsePlayerLibraryOptions {
  username: string;
  /** Feed details when the room is in the snapshot (search can open rooms that are not). */
  room: Room | null;
  /** True once the current stream shows its first frame. */
  hasStartedPlaying: boolean;
  /** Changes per stream lookup, so a re-opened or re-resolved room is recorded again. */
  playbackKey: string;
}

export interface PlayerLibrary {
  isFavourite: boolean;
  toggleFavourite: () => void;
}

function createEntry(username: string, room: Room | null): LibraryEntry {
  return room ? toLibraryEntry(room, Date.now()) : createEntryForUsername(username, Date.now());
}

/** Favourite toggle for the room on screen, and "recently watched" once playback starts. */
export function usePlayerLibrary({
  username,
  room,
  hasStartedPlaying,
  playbackKey,
}: UsePlayerLibraryOptions): PlayerLibrary {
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
