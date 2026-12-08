import { useCallback } from 'react';

import { toggleFavouriteWithToast } from '@/features/favourites/store/favouritesThunks';
import { createSavedRoom } from '@/features/rooms/model/savedRoom';
import { useAppDispatch } from '@/store/hooks';

import type { Room } from '@/features/rooms/model/room.types';

/** Long-press handler for room cards: toggles the room as a favourite, with a toast. */
export function useToggleFavouriteRoom(): (room: Room) => void {
  const dispatch = useAppDispatch();

  return useCallback(
    (room: Room) => {
      dispatch(toggleFavouriteWithToast(createSavedRoom(room.username, room, Date.now())));
    },
    [dispatch],
  );
}
