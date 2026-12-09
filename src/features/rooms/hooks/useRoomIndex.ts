import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';
import { useAppSelector } from '@/store/hooks';

import type { Room } from '@/features/rooms/model/room.types';

/** Live rooms by username from the cached snapshot (built once per snapshot), or null before. */
export const useRoomIndex = (): ReadonlyMap<string, Room> | null => {
  return useAppSelector(selectRoomIndex);
};
