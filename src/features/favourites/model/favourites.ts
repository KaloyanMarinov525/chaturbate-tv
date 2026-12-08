import { FAVOURITES_LIMIT } from './favourites.constants';

import type { SavedRoom } from '@/features/rooms/model/savedRoom.types';

export function isFavourite(favourites: readonly SavedRoom[], username: string): boolean {
  return favourites.some((favourite) => favourite.username === username);
}

/** Adds the room at the front, or removes it when it is already a favourite. */
export function toggleFavourite(
  favourites: readonly SavedRoom[],
  savedRoom: SavedRoom,
  limit = FAVOURITES_LIMIT,
): SavedRoom[] {
  if (isFavourite(favourites, savedRoom.username)) {
    return favourites.filter((favourite) => favourite.username !== savedRoom.username);
  }

  return [savedRoom, ...favourites].slice(0, limit);
}
