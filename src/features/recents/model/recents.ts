import { RECENTS_LIMIT } from './recents.constants';

import type { SavedRoom } from '@/features/rooms/model/savedRoom.types';

/** Moves (or adds) the room to the front, keeping the newest `limit` rooms. */
export function recordRecent(
  recents: readonly SavedRoom[],
  savedRoom: SavedRoom,
  limit = RECENTS_LIMIT,
): SavedRoom[] {
  const otherRecents = recents.filter((recent) => recent.username !== savedRoom.username);

  return [savedRoom, ...otherRecents].slice(0, limit);
}
