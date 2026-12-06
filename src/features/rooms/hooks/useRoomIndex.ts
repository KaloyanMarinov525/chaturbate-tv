import { getRoomIndex } from '@/features/rooms/model/roomIndex';

import { useCachedRoomsSnapshot } from './useCachedRoomsSnapshot';

import type { Room } from '@/features/rooms/model/room.types';

/** Live rooms by username from the cached snapshot (shared index), or null before it loads. */
export function useRoomIndex(): ReadonlyMap<string, Room> | null {
  const { data: snapshot } = useCachedRoomsSnapshot();

  return snapshot ? getRoomIndex(snapshot.rooms) : null;
}
