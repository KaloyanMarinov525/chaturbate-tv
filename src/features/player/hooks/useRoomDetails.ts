import { useRoomIndex } from '@/features/rooms/hooks/useRoomIndex';
import { normalizeUsername } from '@/features/rooms/model/room';

import type { Room } from '@/features/rooms/model/room.types';

/** Feed details (name, viewers, subject, thumbnail) for a room, from the cached snapshot. */
export const useRoomDetails = (username: string): Room | null => {
  return useRoomIndex()?.get(normalizeUsername(username)) ?? null;
};
