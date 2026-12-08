import { useCallback } from 'react';

import { useFavouriteUsernames } from '@/features/favourites/hooks/useFavouriteUsernames';
import { toggleFavouriteWithToast } from '@/features/favourites/store/favouritesThunks';
import { normalizeUsername } from '@/features/rooms/model/room';
import { createSavedRoom } from '@/features/rooms/model/savedRoom';
import { useAppDispatch } from '@/store/hooks';

import { useRoomDetails } from './useRoomDetails';

import type { PlayerFavourite } from './usePlayerFavourite.types';

/** Whether the room on screen is a favourite, and the toggle for it. */
export function usePlayerFavourite(username: string): PlayerFavourite {
  // Feed details when the room is in the snapshot (search can open rooms that are not).
  const room = useRoomDetails(username);
  const dispatch = useAppDispatch();
  const isFavourite = useFavouriteUsernames().has(normalizeUsername(username));

  const toggleFavourite = useCallback(() => {
    dispatch(toggleFavouriteWithToast(createSavedRoom(username, room, Date.now())));
  }, [dispatch, room, username]);

  return { isFavourite, toggleFavourite };
}
