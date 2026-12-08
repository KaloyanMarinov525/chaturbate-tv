import type { LiveStatus } from './liveStatus.types';
import type { Room } from './room.types';

export interface RoomWithStatus {
  room: Room;
  liveStatus: LiveStatus;
}
