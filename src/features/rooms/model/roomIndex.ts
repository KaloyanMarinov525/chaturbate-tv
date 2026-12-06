import { buildRoomIndex } from './selectors';

import type { Room } from './room.types';

const roomIndexes = new WeakMap<readonly Room[], ReadonlyMap<string, Room>>();

/**
 * The username → room index for a snapshot's rooms. Built once per rooms array and shared by
 * every caller, so any component can look rooms up without rebuilding a map of thousands.
 */
export function getRoomIndex(rooms: readonly Room[]): ReadonlyMap<string, Room> {
  const cachedIndex = roomIndexes.get(rooms);

  if (cachedIndex !== undefined) {
    return cachedIndex;
  }

  const roomIndex = buildRoomIndex(rooms);

  roomIndexes.set(rooms, roomIndex);

  return roomIndex;
}
