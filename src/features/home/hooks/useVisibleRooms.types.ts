import type { Room } from '@/features/rooms/model/room.types';

export interface VisibleRooms {
  /** Snapshot rooms that pass Home's filters, in the chosen order (empty before the first load). */
  visibleRooms: readonly Room[];
  visibleUsernames: readonly string[];
}
