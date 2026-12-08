import { selectFavouriteRooms } from '@/features/favourites/store/favouritesSelectors';
import { useAppSelector } from '@/store/hooks';

import type { RoomWithStatus } from '@/features/rooms/model/savedRoomList.types';

/** Favourites as card-ready rooms, with live status from the cached snapshot. */
export function useFavouriteRooms(): readonly RoomWithStatus[] {
  return useAppSelector(selectFavouriteRooms);
}
