import { useCallback, useEffect, useEffectEvent } from 'react';

import { useFavouriteUsernames } from '@/features/library/hooks/useLibrary';
import { createEntryForUsername, toLibraryEntry } from '@/features/library/model/libraryEntry';
import { recentRecorded } from '@/features/library/store/librarySlice';
import { toggleFavourite } from '@/features/library/store/libraryThunks';
import { normalizeUsername } from '@/features/rooms/model/room';
import { useAppDispatch } from '@/store/hooks';

import { useRoomDetails } from './useRoomDetails';

import type { PlayerLibrary, UsePlayerLibraryOptions } from './usePlayerLibrary.types';
import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';
import type { Room } from '@/features/rooms/model/room.types';

const createEntry = (username: string, room: Room | null): LibraryEntry => {
  return room ? toLibraryEntry(room, Date.now()) : createEntryForUsername(username, Date.now());
};

/** Favourite toggle for the room on screen, and "recently watched" once playback starts. */
export const usePlayerLibrary = ({
  username,
  hasStartedPlaying,
  playbackKey,
}: UsePlayerLibraryOptions): PlayerLibrary => {
  // Feed details when the room is in the snapshot (search can open rooms that are not).
  const room = useRoomDetails(username);
  const dispatch = useAppDispatch();
  const favouriteUsernames = useFavouriteUsernames();
  const isFavourite = favouriteUsernames.has(normalizeUsername(username));

  const handleToggleFavourite = useCallback(() => {
    dispatch(toggleFavourite(createEntry(username, room)));
  }, [dispatch, room, username]);

  const recordWatched = useEffectEvent(() => {
    dispatch(recentRecorded(createEntry(username, room)));
  });

  useEffect(() => {
    if (hasStartedPlaying) {
      recordWatched();
    }
  }, [hasStartedPlaying, playbackKey]);

  return { isFavourite, toggleFavourite: handleToggleFavourite };
};
